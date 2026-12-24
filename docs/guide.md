# User guide

[Back to the README](../README.md) · [繁體中文](guide.zh-Hant.md)

The screen, saving, reading templates from your computer, and using a template in VCMI.

## What is a template?

A template is the plan for a random map. It sets how many zones the map has, where players start, how the zones connect, how strong the guards are and how much treasure there is. The game follows it to make a different map each time.

## Quick start

1. Open the [online version](https://bmliao.github.io/vcmi-rmg-template-editor/), preferably in desktop Chrome or Edge.
2. The first visit offers to read templates from your computer. To try the editor first, select Use built-in templates. It then asks once for the language, your VCMI version and whether to use terrains from mods. All of them can be changed later.
3. Choose a template at the top left, click a zone on the map and change its settings on the right.
4. Select Save in General → Basics.
5. To play it, select Export template → Save to VCMI and enable the mod in the VCMI launcher. To pick a certain template in the game, also install the official mod VCMI extras. The steps are in [Use a template in VCMI](#use-a-template-in-vcmi).

To work offline, download `dist/index.html` and open it in a browser.

## Screen

| Place | Use |
| --- | --- |
| Menus at the top left | Template, map size, water and monster strength. The last three start as Random and change with each roll. A value you choose stays fixed |
| Exclamation mark next to the title | Help, and problems found in the template |
| Menu at the top right | Map rules, 1.8 or 1.7.5. They only change the sketch; see [Rules of the map sketch](parameters.md#rules-of-the-map-sketch) |
| Minimap | Hover for details, click a zone to edit it. On a touch screen, long-press to see the details only. Top right switches between surface and underground, bottom left is the dice, bottom right zooms |
| Floating minimap | On narrow screens the map becomes a small window that you can drag when you scroll down |
| Show menu | Choose what the minimap draws, hide the buttons on it, or turn off the animation |
| Treasure value at the top left of the minimap | Estimated treasure of the zone being edited. The slice compares it with the richest zone of the map |
| Right side | The General, Zones and Links tabs |

## Tabs

| Tab | Content |
| --- | --- |
| General → Basics | Saving, import and export, quick setup, template name, map sizes, players, water. Language, folder and Clear saved data are at the bottom |
| General → Bans | Heroes, artifacts, spells and skills that do not appear |
| General → Other | Game settings, such as hero limits and combat rules |
| General → Objects | Object settings for every zone |
| Zones → Basics | Type, size, player, terrain. |
| Zones → Towns | Number and factions of towns |
| Zones → Monsters | Monster strength, factions, joining |
| Zones → Resources | Mines and treasure |
| Zones → Objects | Object settings for this zone only |
| Links | Passages between zones, guard strength, roads |

- With an empty value or rarity under frequency, VCMI 1.8 uses the default of the object and VCMI 1.7.5 uses 0. A new entry starts with the defaults filled in.
- Objects that are always placed appear unless the zone is too crowded. With Random treasure they may not appear.
- Before a JSON export or saving to a folder, the editor looks for settings that VCMI cannot handle. It cannot check the IDs of mod objects.
- Add copies the zone or connection you are editing.
- Parameters marked "1.8" need VCMI 1.8.
- A yellow name with a warning sign means the engine does not support it; see [Parameters the engine does not support](parameters.md#parameters-the-engine-does-not-support).

## Quick setup

This is a trial feature. It only sets the values of a template, so the map in the game can still differ from the description. Please report on GitHub how it plays.

For a quick start without setting every value. Press Randomize next to Quick setup in General → Basics and pick one of the six bubbles to get a whole new template. The template that was open is not changed. The name of the new one is always in English: VCMI puts it in the file name of each random map it saves, and on Windows most names in other scripts make that fail. Use Latin letters for your own names too. The display name and the description are in the language of the page.

- Click a bubble to see what it is about, a sketch of its zones, and its difficulty, treasure and length; pointing at one gives a preview. Play this builds it.
- If the open template has unsaved changes, Randomize first asks whether to save them.
- Every time the window shows six others. The red button at the top right brings the next six; none comes back until all 24 have been shown.
- Surprise in the middle picks one of the six for you.

| Play style | What it is like |
| --- | --- |
| Dragons | One large dragon lair in the middle |
| Undead | Graveyards between all neighbours, no middle |
| Inferno | No way across the surface, only through the underground |
| Heaven | Two cathedrals full of Angels in the middle |
| Frost | Four long arms that wind towards the middle |
| Elven woods | Many small woods that lead into each other, few guards |
| Abyss | Starts below the ground, one large zone on the surface |
| Star gates | Four worlds of different terrain joined by portals only |
| Royal city | One zone with four towns in the middle |
| Tombs | Twelve small tombs around a large desert |
| New world | Small, crowded starts, a wide, rich land beyond and gold mines in the middle |
| Trade road | One long road around the map with a town at every stop |
| Allies | Two against two, each pair with a base in common. Always 4 players, computers included; set the teams in the game |
| Brawl | A tiny map where everybody is next to everybody |
| Magic | Wizard towers that only portals lead to |
| Beasts | Small starts in a vast wilderness |
| Plenty | Large lands, several towns, weak monsters |
| Harsh | Small starts around one shared desert |
| Vaults | Three heavily guarded vaults for every player |
| Islands | An island for everybody and a large one in the middle |
| Open roads | Many links, the main roads without guards |
| Passes | Large lands behind one heavily guarded pass |
| Step by step | Four rings from home to the middle, each stronger than the last |
| Rush | A small map with the starts next to each other |

Every template has equal starts and is for 2 to 4 players, except Allies. Change it afterwards like any other.

- Press Randomize again for another play style or another version. The Back button opens the template from before again.
- The new template is not saved yet. Save stores it in My templates.
- Equal starts are equal in the template; the map itself stays random. Monsters on the way can only be limited to factions, not to one creature.
- The background around the map takes the colour of the play style, also when you open the template again from My templates. The colour is kept in the browser only, not in the file.
- These templates have not been tried in the game yet.

## Saving and files

These buttons are in General → Basics. Point at one to see what it does.

| Button | Effect |
| --- | --- |
| Save | Replaces the open template; the next table shows where |
| Discard changes | Goes back to the last save. The changes cannot be brought back |
| Restore original | Drops the changes kept in the browser and goes back to the original |
| Add template → New template | Starts with the simplest template. With Randomize switched on it also opens the play styles |
| Add template → Copy this template | Makes a copy in My templates; the original stays |
| Add template → Import file | Opens a `.json`, `.h3t` or `rmg.txt` file. It stays in the list only after you save it |
| Export template → a file format | Downloads the current content, including unsaved changes, as VCMI `.json`, HotA `.h3t` or HD `rmg.txt` |
| Export template → Save to VCMI | Writes a separate mod into the folder you choose |
| Delete template | Deletes it from My templates for good |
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

## Reading templates from your computer

Select Choose folder at the bottom of General → Basics. Choose a folder that holds template JSON files directly, the folder of one mod, or one of these `Mods` folders.

| System | Templates included with VCMI | Template mods you installed |
| --- | --- | --- |
| Windows | `C:\Program Files\VCMI\Mods` | `Documents\My Games\vcmi\Mods` |
| macOS | `/Applications/VCMI.app/Contents/Resources/Data/Mods` | `~/Library/Application Support/vcmi/Mods` |
| Linux | Depends on the distribution, for example `/usr/share/games/vcmi/Mods` | `~/.local/share/vcmi/Mods` |

- Without VCMI installed, choose `Mods` in a VCMI source checkout.
- The browser may refuse system folders such as `Program Files` and `~/Library`. Cancel, then select Choose another way: the page can read the folder but not write to it.
- The list shows only the folder chosen last, plus My templates. A folder without templates leaves it empty. To go back, select Change folder → Use built-in templates.
- Choosing `Mods` reads every mod in it, including mods inside mods and mods packed as `Content.zip`. Only the templates listed in `mod.json` are read, whether or not the mod is enabled. Other subfolders are not searched.
- For HotA or HD, choose the game folder, `HotA_RMGTemplates` or `_HD3_Data/Templates`. Add template → Import file also opens a single `.h3t` or `rmg.txt`. See [Read templates of HotA or HD](hota-hd.md#read-templates-of-hota-or-hd).
- A template from `Content.zip` cannot be saved over the original: its changes stay in the browser. Use Export template → Save to VCMI to play it.
- Files are only read in the browser, never uploaded. Phones and tablets cannot read folders.

## What is kept

| Content | After a reload | After closing the tab |
| --- | --- | --- |
| Templates read from a folder | Kept | Cleared, and read again next time |
| Folder and language | Kept | Kept |
| My templates, and changes saved in the browser | Kept | Kept |
| Unsaved changes | Kept | Kept; the browser warns you before closing |

- On the next visit, desktop Chrome or Edge reads the same folder again; select Read again if the browser needs your permission. Elsewhere you choose the folder again.
- When you use Change folder to refresh the list or choose another folder, changes that exist only in the browser move to My templates.
- The online version and a downloaded file keep separate data. Nothing moves to another browser or computer, and clearing browsing data deletes it. Export the templates that matter.

## Map symbols

| Symbol | Meaning |
| --- | --- |
| Number in a dark blue circle | Zone ID; yellow marks the zone you are editing |
| Light red number | Guard strength, for example 7k is 7,000. Hidden when Guards is off |
| Red triangle | Guarded passage by land |
| Orange circle | Underground passage |
| Blue circle | Sea route. VCMI places boats or shipyards here and the guard of the connection has no effect |
| Purple swirl | Portal, one at each end |
| Short white line | Wide passage without guards |
| Diamond | Mine; the color shows the resource |
| Small dot | Treasure; white, orange and yellow from low to high value. Large maps show only some of it |

## Interface language

The first visit follows the language of your browser: Traditional Chinese, Simplified Chinese or English. You can pick another one in the setup window of that visit. To change it later, use Language at the bottom of General → Basics, where Russian is also available. Your choice is remembered.

## Use a template in VCMI

A mod with the same structure was loaded by the VCMI 1.8 development version and generated maps, but the steps in the launcher have not been tested. Back up your own templates first.

With desktop Chrome or Edge:

1. Select Export template → Save to VCMI in General → Basics and choose the VCMI `Mods` folder.
2. The template goes into its own mod, `rmg-editor-templates/`. No file of the game or of another mod changes. Saving the same name again replaces it.
3. Enable that mod in the VCMI launcher.

If you choose a folder other than `Mods`, move `rmg-editor-templates/` into the VCMI `Mods` folder yourself.

Where the page cannot write to the folder, select Export template → VCMI .json and create this inside `Mods`:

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

### Pick a template in the game

The built-in random map screen of VCMI has no list of templates. It draws one of those that fit the map size and number of players. To pick one yourself:

1. Install and enable the official mod VCMI extras in the VCMI launcher, together with its part Extended lobby options.
2. In the game, select New Game → Single Player → Random Map, and set a map size and number of players that the template allows.
3. Open the list of templates, search for yours and select it.

This was tried with VCMI 1.7.5, but not yet with 1.8.

## Limitations

- The tool is made for VCMI 1.8, which is still in development and may change. Only a few templates have been tried in a game, so back up your own templates first.
- Settings marked "1.8" are missing in 1.7.5. A yellow name with a warning sign marks a setting that VCMI does not use.
- The preview is a simplified simulation. Terrain, positions and object counts differ from the maps VCMI generates. The two sets of map rules are compared in [Rules of the map sketch](parameters.md#rules-of-the-map-sketch).
- The `.h3t` and `rmg.txt` exports match the headers and columns of existing files. One template was tried: the `.h3t` started a game in HotA 1.8.1 with HD Mod, and the original map editor generated a map from the `rmg.txt`. HotA does not list `rmg.txt` templates, and Shadow of Death with HD Mod has not been tested.
- For VCMI, only the JSON has been checked: importing and exporting a template keeps its content, and the result matches the VCMI format, with the exceptions listed in [json-check.md](json-check.md). Five templates converted from HotA and HD were loaded in VCMI 1.7.5 and generated maps with the expected layout; guards, treasure and other details were not checked in the game. All tests in the games are in the [test record](testing.md).
- Custom objects are not drawn on the preview. Objects that are always placed are listed when you hover over a zone.
- The `rewardable` format of Pandora boxes and seer huts, and the older list format of `bannedObjects`, cannot be changed in the editor. They are exported unchanged.
- Highlands, Wasteland, Dunes and Asphalt come from mods and are marked “mod”. The game needs the matching mod; without it, VCMI skips the terrain. When any terrain is allowed, the preview can pick these too. Turn off “Mods” next to the map version to hide these choices and keep them out of random picks. Ones already picked stay, and the switch never changes the template.
- The object lists are built into the page, which does not read game files. Objects from mods are not in the lists. Type their ID.
- Traditional Chinese item names come from [vcmi-mods/tchinese-translation](https://github.com/vcmi-mods/tchinese-translation), Simplified Chinese ones from [vcmi-mods/chinese-translation](https://github.com/vcmi-mods/chinese-translation), Russian ones from [vcmi-mods/mega-pack-rus](https://github.com/vcmi-mods/mega-pack-rus). Other releases or translation mods may use different names. Items that share a name get a note in brackets. The game settings labels are our own translations.
- Monsters can be limited by faction, not by single creature. This is a limit of the VCMI template format.
- Comments in an imported file are not kept.
- The Russian interface was translated by AI and is marked "(AI)" in the language list. Its main terms follow the Russian version of the official VCMI map editor. No native speaker has reviewed it yet.
- Fonts load from Google Fonts. Offline, the page uses system fonts.
