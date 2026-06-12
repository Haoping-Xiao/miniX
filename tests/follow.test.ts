import { describe, it, expect } from "vitest";
import { makeUsers } from "./helpers";
import { UserService } from "@/lib/services/UserService";

// 观点 1：能够 follow / unfollow 不同的 user
describe("UserService follow / unfollow", () => {
  it("follow 后，getFollowing 包含被关注者", async () => {
    const { alice, bob } = await makeUsers("alice", "bob");

    await UserService.follow(alice.id, bob.id);

    const following = await UserService.getFollowing(alice.id);
    expect(following.map((u) => u.id)).toEqual([bob.id]);
  });

  it("能同时关注多个不同的 user", async () => {
    const { alice, bob, carol } = await makeUsers("alice", "bob", "carol");

    await UserService.follow(alice.id, bob.id);
    await UserService.follow(alice.id, carol.id);

    const ids = (await UserService.getFollowing(alice.id)).map((u) => u.id);
    expect(ids.sort()).toEqual([bob.id, carol.id].sort());
  });

  it("unfollow 后，getFollowing 不再包含该 user", async () => {
    const { alice, bob } = await makeUsers("alice", "bob");
    await UserService.follow(alice.id, bob.id);

    await UserService.unfollow(alice.id, bob.id);

    expect(await UserService.getFollowing(alice.id)).toHaveLength(0);
  });

  it("关注是单向的：A 关注 B 不代表 B 关注 A", async () => {
    const { alice, bob } = await makeUsers("alice", "bob");
    await UserService.follow(alice.id, bob.id);

    expect((await UserService.getFollowing(bob.id)).map((u) => u.id)).toEqual(
      []
    );
  });

  it("重复 follow 同一个人是幂等的（不报错且不重复）", async () => {
    const { alice, bob } = await makeUsers("alice", "bob");

    await UserService.follow(alice.id, bob.id);
    await expect(UserService.follow(alice.id, bob.id)).resolves.not.toThrow();

    expect(await UserService.getFollowing(alice.id)).toHaveLength(1);
  });

  it("unfollow 一个本就没关注的人不报错（幂等）", async () => {
    const { alice, bob } = await makeUsers("alice", "bob");

    await expect(UserService.unfollow(alice.id, bob.id)).resolves.not.toThrow();
  });

  it("不允许关注自己", async () => {
    const { alice } = await makeUsers("alice");

    await expect(UserService.follow(alice.id, alice.id)).rejects.toThrow();
  });

  it("关注不存在的 user 应报错", async () => {
    const { alice } = await makeUsers("alice");

    await expect(
      UserService.follow(alice.id, "does-not-exist")
    ).rejects.toThrow();
  });
});
