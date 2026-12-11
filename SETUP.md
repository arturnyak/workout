# Workout app: setup

The app runs on the phone and works offline. After each workout and each weight,
it sends all data to your Google Drive:

- `Workout/Weight`: a Google Sheet with the date and the weight in kg.
- `Workout/backup/workout-backup.json`: all data, used to restore it.
- `Workout/backup/workout-backup-YYYY-MM-DD.json`: one copy for each day.

The backup never deletes data. It merges the phone data with the Drive data.

## Part 1: Google backup (on a PC, one time, about 10 minutes)

1. Open https://script.google.com and log in with your Google account.
2. Click **New project**.
3. Click the title "Untitled project" and name it `Workout backup`.
4. Delete all text in `Code.gs`.
5. Paste all text from `apps-script/Code.gs` (this repo).
6. Click **Save** (the disk icon).
7. In the toolbar, select the function `setup`. Click **Run**.
8. Google asks for permission:
   1. Click **Review permissions** and select your account.
   2. Google shows "Google hasn't verified this app". This is normal for your own script.
   3. Click **Advanced**, then **Go to Workout backup (unsafe)**.
   4. Click **Allow**.
9. Click **Deploy** > **New deployment**.
10. Click the gear icon and select **Web app**. Set:
    - Execute as: **Me**
    - Who has access: **Anyone**
11. Click **Deploy**. Copy the **Web app URL** (it ends with `/exec`).
12. In the toolbar, select the function `setupLink`. Click **Run**.
13. The execution log shows a "Setup link". Copy it.
14. Send the link to your phone, for example in an email to yourself.

The link contains your key. Do not share it. A person with the key can read and change your backup.

## Part 2: the phone (one time)

1. Open https://arturnyak.github.io/workout/ in **Chrome**.
2. Tap the menu (three dots), then tap **Add to home screen** > **Install**.
3. Open the setup link from part 1 in Chrome. The app shows "Backup is set up".
4. Open the app from the home screen. After a few seconds, the Today screen shows "Backup: today …".
5. Turn on airplane mode and open the app. It must open with no internet.
6. Turn off airplane mode.

If the link does not work: open **Settings** in the app, paste the Web app URL and the key, and tap **Save**.

## A new phone

1. Do part 2 on the new phone.
2. The app gets all workouts and weights from Google Drive in the first backup.

## Change the script later

1. Paste the new `Code.gs` text and click **Save**.
2. Click **Deploy** > **Manage deployments**.
3. Click the pencil icon. In **Version**, select **New version**. Click **Deploy**.

The Web app URL stays the same, so the phone needs no change.

## Backup status

- Green "Backup: today 07:42": the last backup worked.
- Red text: the last backup failed, or it is more than 3 days old. Open the app with internet. It tries again each time it opens.
- Settings > **Export** saves one file with all data. Use it as a second backup.
