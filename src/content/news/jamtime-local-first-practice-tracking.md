---
title: "JamTime: practice tracking that stays on your device"
summary: The thinking behind JamTime's local-first design, on-device audio analysis and SQLite storage.
date: 2026-12-12
category: Development update
product: jamtime
---

JamTime is an open-source music practice tracker built around a simple idea: musicians should be able to understand their practice habits without handing their data to anyone else.

## Automatic, on-device detection

Rather than relying on you to start and stop a timer, JamTime listens for practice using audio analysis that runs entirely on your device. Audio is processed locally to detect when you are playing; it is not uploaded.

## Local-first by design

Practice history is stored in a local SQLite database that you own. It works offline, it is fast, and it can be backed up or exported like any other file.

## Open source

JamTime's source code is published on [GitHub](https://github.com/Central3465/jamatime). Contributions, bug reports and feature ideas are welcome.
