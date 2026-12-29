# Host Project Ages 0.9.3.1 on a server host

This is for a Minecraft server you rent from a server host (any host that runs Minecraft Java servers).
It takes about 15 minutes, most of it waiting.

**You need:**
- A Minecraft Java server plan with at least 8 GB of memory (10 to 12 GB for 5 or more players).
- The host pack, `Project-Ages-Server-0.9.3.1-for-hosts.zip`: "Download for server hosts" on https://mc.cobaltforge.net, or from https://github.com/BluPhoenix8/Project-Ages/releases/latest

The host pack is small: your server downloads NeoForge and the mods by itself on its first start.

## 1. Set up your server in the host's control panel

1. Stop the server.
2. Set the **Java version to 21**. It's often under Startup or Settings (some hosts call it the "Docker image").
3. Set the **server jar to `server.jar`**. If the host asks for a server type, pick **Custom JAR**, not NeoForge or a modpack.
4. On a new server, delete the files the host already put there.

## 2. Upload the host pack

1. Open the host's **File Manager** and go to the main folder.
2. Upload the zip, then use the host's **Unarchive** (or Extract) on it. You can delete the zip afterward.
   No unzip button? Unzip it on your computer and upload the files with SFTP (for example FileZilla).
3. Check that `server.jar` and the `config`, `kubejs` and `hostpack` folders are in the main folder itself, not inside
   another folder. If they ended up inside one, move them up.

## 3. Add 2 mods by hand

Their authors don't let other programs download them, so you get them yourself, once:

- **Create: Lift n' Load:** open https://www.curseforge.com/minecraft/mc-mods/create-lift-n-load/files/8872270 and press Download. You get `Lift-n-Load-1.21.1-1.1.prev.b.jar`. Upload it into the `mods` folder.
- **Star Worm Core:** open https://www.curseforge.com/minecraft/mc-mods/star-worm-core/files/10451012 and press Download. You get `swcore_neoforge_1.21.1_7.0.1.jar`. Upload it into the `mods` folder.

If you forget, the server tells you on its first start, with the same link.

## 4. Start it

1. Press **Start**. The first time, it stops right away and asks you to agree to Minecraft's EULA
   (https://aka.ms/MinecraftEULA). Press your host's Accept button if it shows one. Otherwise open `eula.txt`,
   change `eula=false` to `eula=true`, save, and press Start again.
2. The first real start takes 5 to 15 minutes: it installs NeoForge and downloads about 1 GB of mods from
   CurseForge and Modrinth. The console shows `[Project Ages]` lines while it works. Wait until it says **Done**.
3. Make yourself an operator: type `op YourName` in the console.

## 5. Let players in

- Players install **Project Ages 0.9.3.1** from CurseForge, the same version as the server.
- They join with the address your host gives you.
- Voice chat needs one extra UDP port. Ask your host for one, then put its number on the `port=` line of
  `config/voicechat/voicechat-server.properties` (it appears after the first start) and restart.

## Updating to a new version

1. Make a backup in your host's control panel, then stop the server.
2. Upload the new version's host pack and unzip it into the same main folder. Say yes to replacing files.
3. Press Start. It takes away the old version's mods and files, downloads the new ones, and keeps your world,
   settings, operators, whitelist and any mods you added yourself.

Players update their game to the same version.

## If something goes wrong

- **"Project Ages needs Java 21":** set the Java version to 21 (step 1).
- **"...added by hand":** follow the steps the console shows (the same as step 3 above).
- **"didn't download":** press Start again. It only downloads what's still missing.
- **Stops or crashes with "out of memory":** give the server more memory in your host's control panel.
- **Still stuck?** Ask in the Project Ages Discord: https://discord.gg/HPTAfCepWK

Running it on your own computer instead? The regular server pack with the server panel is easier. Or use this one:
start `run.bat` (Windows) or `run.sh` (Linux or Mac) with Java 21, and set the memory in `user_jvm_args.txt`.
