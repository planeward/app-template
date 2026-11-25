# Add {{APP_NAME}} to your workspace

<!--
  Guide for the workspaces that install your app. Before sharing it:
  - replace every {{PLACEHOLDER}};
  - describe what your app does and what it stores;
  - delete permission rows your app doesn't request, and the matching arrows in the diagrams;
  - list your app's own permissions (from src/lib/permissions.ts) in "Who can do what";
  - the diagrams use Mermaid, which GitHub renders; elsewhere, render them to images or remove them;
  - delete this comment.
  Publish it wherever your users will find it (your site, a help center, or send it as-is).
-->

{{APP_NAME}} runs inside your Planeward workspace as a staff dashboard and, if you use Community, inside your community as a channel. {{ONE_SENTENCE_DESCRIPTION}}

For how apps work in Planeward in general, see [Apps in your community](https://docs.planeward.com/docs/community/apps).

```mermaid
flowchart LR
  us["{{PUBLISHER_NAME}}"] -->|"install link"| you["You"]
  you -->|"install +<br/>permissions"| installed["{{APP_NAME}}<br/>installed"]
  installed -->|"add as<br/>channel"| channel["{{APP_NAME}} channel"]
  channel -->|"open"| members["Your members"]
  installed -.->|"open<br/>dashboard"| dashboard["Staff dashboard"]
```

## What you need

- A Planeward workspace. **Community** is only needed for the members' channel.
- The **Manage apps** permission in that workspace.

## Install

1. Open the install link: {{INSTALL_LINK}}
2. Check that the app is **{{APP_NAME}}** by **{{PUBLISHER_NAME}}**.
3. Pick the **Workspace** to install it in.
4. Review the permissions (see below) and select **Install {{APP_NAME}}**.

Staff open the dashboard from the workspace **Apps** page.

## Add it to your community

1. In Planeward, go to **Community › Apps**.
2. Open the **⋯** menu on {{APP_NAME}} and select **Add as channel**.
3. Name the channel, pick a category and select **Add channel**.

Members who can see that category now see {{APP_NAME}} in the sidebar.

## Who can do what

{{APP_NAME}} has its own permissions. Set them after installing:

| Permission             | Where you set it                                                                             | Default |
| ---------------------- | -------------------------------------------------------------------------------------------- | ------- |
| **Create posts**       | The {{APP_NAME}} channel or its category: On, Unset or Off for @everyone, plans, staff roles | On      |
| **Delete any post**    | The {{APP_NAME}} channel or its category: On, Unset or Off for @everyone, plans, staff roles | Off     |
| **Send announcements** | Your workspace roles: on or off per role                                                     | Off     |

Admins don't get these automatically: turn them on for the staff roles that need them. When {{APP_NAME}} adds a permission, press **Refresh permissions** on the workspace **Apps** page to see it.

## Permissions we ask for

| Permission                                        | Why {{APP_NAME}} needs it                                                                                                                                                                                    |
| ------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| **Community — read members**                      | {{WHY_READ_MEMBERS}} (for example: show the member list on the dashboard.)                                                                                                                                   |
| **Community — post messages as the app**          | {{WHY_POST_MESSAGES}} (for example: post announcements to a channel you pick.)                                                                                                                               |
| **Community — read public channels and messages** | {{WHY_READ_MESSAGES}} (for example: notice a member's first post.)                                                                                                                                           |
| **Community — manage and award badges**           | {{WHY_AWARD_BADGES}} (for example: award a "First post" badge.)                                                                                                                                              |
| **Community — send notifications**                | {{WHY_SEND_NOTIFICATIONS}} (for example: tell a member they earned a badge.) {{APP_NAME}} sends in-app and push notifications titled with its name. Members can switch them off, and they never go by email. |

You can untick a permission when installing. {{WHAT_STOPS_WORKING_WITHOUT_IT}}

## Your data

```mermaid
flowchart LR
  community["Your community<br/>on Planeward"]
  app["{{APP_NAME}}<br/>(run by {{PUBLISHER_NAME}})"]
  store[("{{APP_NAME}} storage<br/>{{HOSTING_AND_REGION}}")]
  community -->|"viewer's name, avatar,<br/>member or staff, channel"| app
  community -.->|"member list, no emails<br/>(if you allow it)"| app
  community -.->|"messages in channels everyone<br/>can see (if you allow it)"| app
  app -.->|"posts with an APP badge<br/>(if you allow it)"| community
  app -.->|"badges on member profiles<br/>(if you allow it)"| community
  app --> store
```

- **What Planeward tells us when someone opens the app:** their display name, avatar, whether they're a member or staff, which channel they opened, and which of {{APP_NAME}}'s permissions they have. We never receive passwords, and never receive email addresses from Planeward.
- **What we store:** {{WHAT_YOU_STORE}} (for example: posts members write in the app, kept per channel.)
- **Where it's stored:** {{HOSTING_AND_REGION}}
- **When you uninstall:** {{RETENTION_AFTER_UNINSTALL}} (for example: deleted within 30 days, or on request.)
- **Privacy policy:** {{PRIVACY_POLICY_URL}}

## Remove it

Uninstall {{APP_NAME}} from the workspace **Apps** page. Its channels are removed and its access ends right away. Messages it already posted in your community stay.

## Help

{{SUPPORT_EMAIL_OR_URL}}
