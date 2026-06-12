import { describe, it, expect } from "vitest";
import { makeUsers, makeTweet, at } from "./helpers";
import { UserService } from "@/lib/services/UserService";
import { TweetService } from "@/lib/services/TweetService";
import { FeedService } from "@/lib/services/FeedService";

// 观点 2：能够查询 following 的 post，按时间倒序
describe("FeedService.getFeed —— 聚合 + 排序", () => {
  it("只包含关注对象的推文，不含自己、不含未关注者", async () => {
    const { me, bob, carol } = await makeUsers("me", "bob", "carol");
    await UserService.follow(me.id, bob.id);

    await makeTweet(me.id, "我自己的推文", at("2026-01-01T10:00:00Z"));
    await makeTweet(bob.id, "bob 的推文", at("2026-01-01T11:00:00Z"));
    await makeTweet(carol.id, "carol 的推文(未关注)", at("2026-01-01T12:00:00Z"));

    const feed = await FeedService.getFeed(me.id);
    expect(feed.map((t) => t.content)).toEqual(["bob 的推文"]);
  });

  it("多个关注对象的推文按 createdAt 倒序归并", async () => {
    const { me, bob, carol } = await makeUsers("me", "bob", "carol");
    await UserService.follow(me.id, bob.id);
    await UserService.follow(me.id, carol.id);

    await makeTweet(bob.id, "T1-09点", at("2026-01-01T09:00:00Z"));
    await makeTweet(carol.id, "T2-10点", at("2026-01-01T10:00:00Z"));
    await makeTweet(bob.id, "T3-11点", at("2026-01-01T11:00:00Z"));

    const feed = await FeedService.getFeed(me.id);
    expect(feed.map((t) => t.content)).toEqual(["T3-11点", "T2-10点", "T1-09点"]);
  });

  it("没有关注任何人时，feed 为空", async () => {
    const { me, bob } = await makeUsers("me", "bob");
    await makeTweet(bob.id, "bob 的推文", at("2026-01-01T11:00:00Z"));

    expect(await FeedService.getFeed(me.id)).toHaveLength(0);
  });

  it("支持 limit，只返回最近 N 条", async () => {
    const { me, bob } = await makeUsers("me", "bob");
    await UserService.follow(me.id, bob.id);

    await makeTweet(bob.id, "old", at("2026-01-01T08:00:00Z"));
    await makeTweet(bob.id, "mid", at("2026-01-01T09:00:00Z"));
    await makeTweet(bob.id, "new", at("2026-01-01T10:00:00Z"));

    const feed = await FeedService.getFeed(me.id, 2);
    expect(feed.map((t) => t.content)).toEqual(["new", "mid"]);
  });
});

// 观点 3：follow / unfollow 后整个 timeline 能够 update
describe("FeedService —— follow/unfollow 后 timeline 实时变化", () => {
  it("follow 之后，对方已有的推文立即出现在 feed", async () => {
    const { me, bob } = await makeUsers("me", "bob");
    await makeTweet(bob.id, "bob 早就发的", at("2026-01-01T11:00:00Z"));

    expect(await FeedService.getFeed(me.id)).toHaveLength(0);

    await UserService.follow(me.id, bob.id);

    expect((await FeedService.getFeed(me.id)).map((t) => t.content)).toEqual([
      "bob 早就发的",
    ]);
  });

  it("已关注对象新发推，会进入 feed 顶部", async () => {
    const { me, bob } = await makeUsers("me", "bob");
    await UserService.follow(me.id, bob.id);
    await makeTweet(bob.id, "旧推", at("2026-01-01T09:00:00Z"));

    await TweetService.post(bob.id, "刚发的新推");

    const feed = await FeedService.getFeed(me.id);
    expect(feed[0].content).toBe("刚发的新推");
    expect(feed).toHaveLength(2);
  });

  it("unfollow 之后，对方推文从 feed 消失", async () => {
    const { me, bob, carol } = await makeUsers("me", "bob", "carol");
    await UserService.follow(me.id, bob.id);
    await UserService.follow(me.id, carol.id);
    await makeTweet(bob.id, "bob 推", at("2026-01-01T09:00:00Z"));
    await makeTweet(carol.id, "carol 推", at("2026-01-01T10:00:00Z"));

    await UserService.unfollow(me.id, bob.id);

    expect((await FeedService.getFeed(me.id)).map((t) => t.content)).toEqual([
      "carol 推",
    ]);
  });
});
