---
title: Boioshies
pitch: 'A physics co-op puzzle game for two, on the couch or online, where you line up your shots and play them out together.'
status: in-development
featured: true
order: 1
type: game
role: Lead Programmer
accent: '#7b68ee'
teamSize: 5
period:
  start: '2026'
  end: current
skills:
  - godot
  - csharp
  - game-design
  - steamworks
  - multiplayer
  - networking
  - gameplay-programming
cover:
  src: media/boioshies_mockup.jpg
  alt: 'Mockup of Boioshies'
media: []
links:
  - label: Steam
    url: https://store.steampowered.com/app/5320020
outcome: 'Steam page live, with release planned for 2027.'
contributions:
  - text: "Designed the online co-op networking on Godot's multiplayer API over Steam with GodotSteam. Each player simulates their own ball for instant control, while the host owns the shared state."
    skills: [networking, multiplayer, steamworks, godot, csharp]
  - text: 'Removed input lag for the joining player by replacing host correction with owner authority and host-validated claims. Tested at a 100 ms round trip with simulated latency, jitter and packet loss.'
    skills: [networking, multiplayer, gameplay-programming]
  - text: 'Built the core physics-based gameplay interactions, including target balls and pockets.'
    skills: [gameplay-programming, godot, csharp]
---

Boioshies is a co-op game for two, played on the couch or online with Steam friends. As Boio and Oshi, you face the trials of the Boioshie Gods. You line up your moves in sequence, then set them off together and try to pocket every ball before time runs out. If you don't finish in time, you start the trial again.

I'm the lead programmer in a team of five at Angry Scientist, working in Godot with C#.
