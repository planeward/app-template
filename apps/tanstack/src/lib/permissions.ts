import { definePermissions, type PlanewardPermissionKey } from "@planeward/sdk";

/**
 * The permissions this app declares, served at
 * `/.well-known/planeward-permissions`. Planeward reads them on install and on
 * "Refresh permissions", the workspace grants each key, and the viewer token's
 * `permissions` claim lists the keys granted to that viewer: community keys in
 * experience tokens, dashboard keys in dashboard tokens.
 */
export const permissions = definePermissions({
  dashboard: [
    {
      key: "announce.send",
      name: "Send announcements",
      description: "Post messages as the app from the dashboard.",
      default: "off",
    },
  ],
  community: [
    {
      key: "posts.create",
      name: "Create posts",
      description: "Write posts on the Board.",
      default: "on",
    },
    {
      key: "posts.delete_any",
      name: "Delete any post",
      description: "Remove anyone's post from the Board.",
      default: "off",
    },
  ],
});

export type AppPermission = PlanewardPermissionKey<typeof permissions>;
