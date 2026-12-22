# Random map template editor

[繁體中文](README.zh-Hant.md)

`AI-assisted` `VCMI 1.7.5` `GPL-2.0-or-later`

A web tool for editing random map templates for [VCMI](https://vcmi.eu), the open-source Heroes of Might and Magic III engine. Change a setting and see the effect on a sketch of the map right away. The whole tool is a single HTML file: open it and start.

**[Use it online](https://bmliao.github.io/vcmi-rmg-template-editor/)**, with nothing to download or install.

[![The editor: map preview on the left, zone settings on the right](docs/images/editor-en.png)](https://bmliao.github.io/vcmi-rmg-template-editor/)

This is a personal project made with reference to VCMI, to make editing templates more intuitive. The code, interface texts and documents were written with the help of AI (Claude).

> Only the exported files have been checked so far. Nothing has been tested in VCMI, HotA or HD itself. The method and results are in [docs/json-check.md](docs/json-check.md) (in Chinese).

## VCMI version

Based on release **1.7.5** and the 1.8.0 development version (`5f7a0bced`, 20 December 2026).

- **Parameters** follow the template format of these two versions. Those that 1.7.5 does not support yet have a yellow warning sign; see [Parameters the engine does not support](#parameters-the-engine-does-not-support).
- **The map sketch** is a simplified simulation and differs from the maps VCMI generates. The gap may grow if VCMI changes its generator.
- **For a newer version**, follow the steps in [docs/engine-support.md](docs/engine-support.md) (in Chinese).

## Quick start

1. Open the [online version](https://bmliao.github.io/vcmi-rmg-template-editor/), preferably in desktop Chrome or Edge. To work offline, download `dist/index.html` and open it in a browser.
2. The first visit follows the system language for Traditional and Simplified Chinese; all other systems start in English. To change it, use Language at the top of General → Basics; the choice is remembered.
3. The first visit offers to read templates from your computer. To try the editor first, select Use built-in templates.
4. Choose a template at the top left, and roll the dice at the bottom left of the map for other random results.
5. Click a zone on the map and change its settings on the right. The map updates at once.
6. Select Save in General → Basics.

To play a template, see [Use a template in VCMI](#use-a-template-in-vcmi).

## User guide

### Screen

| Place | Use |
| --- | --- |
| Menus at the top left | Template, map size, water and monster strength. The last three start as Random: each roll picks values the template allows. A value you choose stays fixed |
| Minimap | Hover for details of a zone or guard, click a zone to edit it. Top right switches between surface and underground, bottom left is the dice, bottom right zooms; drag to move a zoomed map |
| Buttons below the minimap | Show or hide IDs, guards, mines and treasure |
| Starting zone treasure | Compares the treasure in the starting zones. The figures update live with the map and are not part of the template. Scroll down when there are many players |
| Right side | The General, Zones and Links tabs |

### Tabs

| Tab | Content |
| --- | --- |
| General → Basics | Language, folder, saving, import and export, template name, map sizes, players, water |
| General → Bans | Heroes, artifacts, spells and skills that do not appear |
| General → Other | Game settings, such as hero limits and combat rules |
| General → Custom | Object settings for every zone |
| Zones → Basics | Type, size, player, monsters, terrain |
| Zones → Towns | Number and factions of towns |
| Zones → Resources | Mines and treasure |
| Zones → Custom | Object settings for this zone only |
| Links | Passages between zones, guard strength, roads |

- Custom has its own tabs for bans, frequency, objects that are always placed and so on. The number is how many entries are set.
- Ban lists show one group at a time. Changed lists the entries you set, and a search looks through every group.
- A yellow name with a warning sign means the engine does not support it; see [Parameters the engine does not support](#parameters-the-engine-does-not-support).

### Saving and files

These buttons are in General → Basics. Point at one to see what it does.

| Button | Effect |
| --- | --- |
| Save | Replaces the open template; the next table shows where |
| Undo | Takes back the last parameter change, repeatedly if needed. It does not affect the dice |
| Copy | Makes a copy in My templates; the original stays |
| Discard changes | Goes back to the last save |
| Restore original | Drops the changes kept in the browser and goes back to the original |
| Delete template | Deletes it from My templates for good |
| Import file | Opens a `.json` file. It stays in the list only after you save it |
| Export file | Downloads the current content, including unsaved changes, as VCMI `.json`, HotA `.h3t` or HD `rmg.txt` |
| Save to VCMI | Writes a separate mod into the folder you choose |
| Clear saved data | Deletes everything kept in the browser, including My templates and the language. Files in your folders do not change |

| Template from | Where Save puts it |
| --- | --- |
| A folder the page can write to | Overwrites the original file |
| A folder the page cannot write to | Only in the browser, marked (edited) in the list |
| Built-in | Only in the browser, marked (edited) in the list |
| My templates, or new | My templates in the browser |

- Before the first save of a built-in or folder template the editor offers a backup, once for each template. When a file is written, the backup is a `.bak` file next to it, and an existing backup is never replaced; otherwise it is downloaded.
- Comments in an overwritten file are lost.
- Writing into a folder needs desktop Chrome or Edge.

### Reading templates from your computer

Select Choose folder in General → Basics. Choose a folder that holds template JSON files directly, the folder of one mod, or one of these `Mods` folders.

| System | Templates included with VCMI | Template mods you installed |
| --- | --- | --- |
| Windows | `C:\Program Files\VCMI\Mods` | `Documents\My Games\vcmi\Mods` |
| macOS | `/Applications/VCMI.app/Contents/Resources/Data/Mods` | `~/Library/Application Support/vcmi/Mods` |
| Linux | Depends on the distribution, for example `/usr/share/games/vcmi/Mods` | `~/.local/share/vcmi/Mods` |

- Without VCMI installed, choose `Mods` in a VCMI source checkout.
- The browser may refuse system folders such as `Program Files` and `~/Library`. Cancel, then select Choose another way: the page can read the folder but not write to it.
- The list shows only the folder chosen last, plus My templates. A folder without templates leaves it empty. To go back, select Change folder → Use built-in templates.
- Deeper subfolders are not searched. In a mod only the templates listed in `mod.json` are read, whether or not the mod is enabled; choose mods inside mods separately. Mods packed as `Content.zip` are not read.
- Templates with the same name show where they come from.
- Some browsers do not report a completely empty folder; select Clear the list as well.
- Files are only read in the browser, never uploaded. Phones and tablets cannot read folders.

### What is kept

| Content | After a reload | After closing the tab |
| --- | --- | --- |
| Templates read from a folder | Kept | Cleared, and read again next time |
| Folder and language | Kept | Kept |
| My templates, and changes saved in the browser | Kept | Kept |
| Unsaved changes | Kept | Kept; the browser warns you before closing |

- On the next visit, desktop Chrome or Edge reads the same folder again; select Read again if the browser needs your permission. Elsewhere you choose the folder again.
- When you use Change folder to refresh the list or choose another folder, changes that exist only in the browser move to My templates.
- The online version and a downloaded file keep separate data. Nothing moves to another browser or computer, and clearing browsing data deletes it. Export the templates that matter.

### Map symbols

| Symbol | Meaning |
| --- | --- |
| Number in a dark blue circle | Zone ID; yellow marks the zone you are editing |
| Light red number | Guard strength, for example 7k is 7,000 |
| Red triangle | Guarded passage by land |
| Orange circle | Underground passage |
| Blue circle | Sea route |
| Purple circle | Portal |
| Short white line | Wide passage without guards |
| Diamond | Mine; the color shows the resource |
| Small dot | Treasure; white, orange and yellow from low to high value. Large maps show only some of it |

## Use a template in VCMI

These steps follow the VCMI mod format and have not been tested in the game. Back up your own templates first.

With desktop Chrome or Edge:

1. Select Save to VCMI in General → Basics and choose the VCMI `Mods` folder.
2. The template goes into its own mod, `rmg-editor-templates/`. No file of the game or of another mod changes. Saving the same name again replaces it.
3. Enable that mod in the VCMI launcher.

If you choose a folder other than `Mods`, move `rmg-editor-templates/` into the VCMI `Mods` folder yourself.

Where the page cannot write to the folder, select Export file and create this inside `Mods`:

```text
Mods/
  my-templates/
    mod.json
    Content/
      config/
        myTemplate.json   ← the exported file
```

`mod.json`:

```json
{
	"name" : "My templates",
	"description" : "Random map templates",
	"version" : "1.0.0",
	"author" : "Your name",
	"contact" : "",
	"modType" : "Templates",
	"templates" : [ "config/myTemplate.json" ]
}
```

Then enable the mod in the VCMI launcher.

## Use a template in HotA or HD (in testing)

Export file can also write the table formats of the original game. Neither has been tried in the game yet, so please report what happens if you do.

| | `rmg.txt` | `.h3t` |
|---|---|---|
| Game | Shadow of Death or Complete with HD Mod | Horn of the Abyss, with or without HD Mod |
| Layout | Original, 85 columns | HotA 1.7, 138 columns |
| Where to put it, in the game folder | `_HD3_Data/Templates/<template name>/rmg.txt` | `HotA_RMGTemplates/<template name>/<template name>.h3t` |

Choose by the game: with HotA installed use `.h3t`, even if you also run HD Mod.

### What each format holds

| Setting | `rmg.txt` | `.h3t` |
|---|---|---|
| Player counts, zone types and sizes, towns, mines, terrain, up to 3 treasure tiers | Yes | Yes |
| Monster strength and factions, link guards, wide links | Yes | Yes |
| Largest map | XL with underground | G with underground |
| Template description | No | Yes |
| Bans and permissions for heroes, artifacts, spells and skills | No | Yes |
| Monster joining | No | Yes, percentages as 25, 50, 75 or 100 and custom aggression as the closest level |
| Zone on the surface or underground | No | Yes |
| Roads on links, portals, links that only pull together | No | Yes |
| Cove and Factory | No | Yes, in zones that name them |
| Battle round limit | No | Yes |
| Other game settings | No | No |
| Custom objects, mod content | No | No |
| Sealed zones | As treasure zones | As treasure zones |
| One-way portals | As normal links | As two-way portals |
| Links that push apart, town hints, zone layout and unguarded town options | No | No |
| Allowed water types | No, choose water in the game | No, choose water in the game |
| Names and descriptions in other scripts than Latin | No | No |

- Before exporting, the page lists the settings of the open template that the chosen format cannot hold.
- The order of the four joining percentages in `.h3t` is an assumption. Whether other HotA versions read the 1.7 layout has not been checked.
- VCMI's templates leave out some values of the original ones, such as mine density, so exporting them does not restore the original file.
- Ask the author before you publish a converted template that someone else made.

This tool is unofficial and is not connected with the HotA or HD Mod teams.

## Development

Requires Node.js 20 or later. There are no other dependencies.

```bash
npm run build
```

```bash
npm test
```

To test with more of the official templates, set `VCMI_RMG` to their folder:

```bash
VCMI_RMG=/path/to/vcmi/Mods/vcmi/Content/config/rmg/heroes3 npm test
```

| Path | Purpose |
| --- | --- |
| `src/core.js` | Reads templates and simulates the map |
| `src/export.js` | Writes HotA `.h3t` and `rmg.txt` |
| `src/lang.js` | Interface languages |
| `src/names.js` | Names of artifacts, spells, skills, creatures, heroes, map objects, dwellings and game settings |
| `src/data.js` | Lists of those items and the game settings, written by the next script |
| `scripts/update-data.js` | Updates `src/data.js` from the VCMI source |
| `src/shell.html` | Layout, drawing and controls |
| `src/objects.js` | Controls for custom objects |
| `templates/` | Built-in templates, listed in `PRESETS` in `scripts/build.js` |
| `index.html` | Entry page of the online version, leads to `dist/index.html` |
| `scripts/build.js` | Combines everything into `dist/index.html` |
| `test/editor.test.js` | Tests for reading templates, the simulation and the build |
| `docs/json-check.md` | Results of the JSON check (in Chinese) |
| `docs/engine-support.md` | Checklist of unsupported parameters (in Chinese), written by `scripts/check-support.js` |

Rebuild after changing `src/` or `templates/`, and commit `dist/index.html` with the change.

### Adding an interface language

Copy the `en` block in `src/lang.js` and `src/names.js`, change its code and `name`, translate the values and rebuild. Keep placeholders such as `{zone}` as they are. Missing texts fall back to English.

## Parameters the engine does not support

The editor offers controls for every template parameter. When VCMI does not use one, its name is yellow with a yellow warning sign, and hovering shows why. The value is still saved and exported.

| Parameter | Reason |
| --- | --- |
| `townDensity`, `castleDensity` | Not used when VCMI generates a map |
| `townTypesLikeZone`, `townTypesNotLikeZone`, `townTypesRelatedToZoneTerrain` | Not used when VCMI generates a map; use `townHints` |
| `visiblePositionX`, `visiblePositionY`, `visibleSize` | Only used on screen in the VCMI map editor |
| `monsterJoining`, `townsIgnoreGuards`, `penroseTileScale`, `oneWay` links | Missing in VCMI 1.7.5 |
| `customObjects` for the whole template (zones have it in 1.7.5) | Missing in VCMI 1.7.5 |
| In `customObjects`: `closeObjects`, `spellScrolls`, `pandoraBoxes`, `seerHuts`, and random dwellings, spell scrolls, Pandora box and seer hut contents in `requiredObjects` | Missing in VCMI 1.7.5 |
| In `settings`: `heroes.hireDefeated`, `heroes.maximalPrimarySkills`, `heroes.movementPointsAir`, `heroes.specialtySpellScaling`, `combat.luckyStrikeAffectsAllTargets`, `combat.surrenderCostDivisor`, `combat.maxRounds`, `creatures.stackExperienceLimit`, `creatures.stackExperiencePerBattle`, `creatures.stackExperienceAfterUpgrade`, `mapObjects.roadsAboveSpecialGround`, `pathfinder.blockDisembarkOnHole` | Missing in VCMI 1.7.5 |

Based on the source of VCMI 1.7.5 and development commit `5f7a0bced`. The item-by-item checklist for the next release is in [docs/engine-support.md](docs/engine-support.md) (Chinese), written by `scripts/check-support.js`.

Treat new parameters the same way: check the VCMI source, add the control anyway, wrap its name in `flag('unused', ...)` or `flag('newer', ...)` in `src/shell.html`, and add it to this table. `scripts/update-data.js` marks the settings by itself.

## Limitations

- The preview is a simplified simulation. Terrain, positions and object counts differ from the maps VCMI generates.
- The `.h3t` and `rmg.txt` exports have only been compared with existing files: headers and columns match, but no game has loaded them yet.
- For VCMI, only the JSON has been checked: importing and exporting a template keeps its content, and the result matches the VCMI format, with the exceptions listed in [docs/json-check.md](docs/json-check.md). Loading in VCMI and the maps it generates have not been tested.
- Custom objects are not drawn on the preview. Objects that are always placed are listed when you hover over a zone.
- The `rewardable` format of Pandora boxes and seer huts, and the older list format of `bannedObjects`, can only be edited as JSON.
- The object lists are built into the page, which does not read game files. Objects from mods are not in the lists. Type their ID.
- Traditional Chinese item names come from [vcmi-mods/tchinese-translation](https://github.com/vcmi-mods/tchinese-translation), Simplified Chinese ones from [vcmi-mods/chinese-translation](https://github.com/vcmi-mods/chinese-translation), Russian ones from [vcmi-mods/mega-pack-rus](https://github.com/vcmi-mods/mega-pack-rus). Other releases or translation mods may use different names. Items that share a name get a note in brackets. The game settings labels are our own translations.
- Monsters can be limited by faction, not by single creature. This is a limit of the VCMI template format.
- Comments in an imported file are not kept.
- The Russian interface was translated by AI and is marked "(AI)" in the language list. Its main terms follow the Russian version of the official VCMI map editor. No native speaker has reviewed it yet.
- Fonts load from Google Fonts. Offline, the page uses system fonts.

## Acknowledgements

Thanks to the [vcmi/vcmi](https://github.com/vcmi/vcmi) project and everyone who contributes to it. The template format, the built-in templates and the game data lists come from that project, and the map sketch draws on how it generates maps.

The Chinese names come from [vcmi-mods/tchinese-translation](https://github.com/vcmi-mods/tchinese-translation) (Traditional) and [vcmi-mods/chinese-translation](https://github.com/vcmi-mods/chinese-translation) (Simplified), and the Russian names from [vcmi-mods/mega-pack-rus](https://github.com/vcmi-mods/mega-pack-rus). Thanks to their translators. None of these projects states a license.

## License

GPL-2.0-or-later. See [LICENSE](LICENSE).

The five templates in `templates/` are unmodified copies from `Mods/vcmi/Content/config/rmg/` in [VCMI](https://github.com/vcmi/vcmi). Copyright belongs to the VCMI contributors.

The tool contains no graphics, music or code from the game. The game title and item names belong to their respective owners and are not covered by the GPL license.
