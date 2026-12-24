# Templates of HotA and HD

[Back to the README](../README.md) · [繁體中文](hota-hd.zh-Hant.md)

## Read templates of HotA or HD

The editor converts `.h3t` and `rmg.txt` to VCMI's format. The original files do not change; use Export template → Save to VCMI to play a converted template there. Results on real templates are in [format-comparison.md](format-comparison.md) (in Chinese).

These settings have no match in VCMI or are not converted yet, and are left out:

- Object lists, combination artifacts, spell research, special weeks, rock blocks and zone sparseness
- Town and terrain hints, mine density, monsters that match the town
- Zones and links that only appear for some player counts: all of them are kept
- Heroes, artifacts, spells and skills that HotA adds, and the Bulwark town
- Border guards become monsters worth 12,500, as in VCMI's own versions of these templates
- Mirror templates: only the half written in the file is converted, and links to the other half are left out

When a file has mistakes:

- An empty file, or one without the header rows of a template table, is not opened.
- With invalid numbers, links to a zone that does not exist or repeated zone numbers, the template still opens. A list shows the row, the column and what was done. Rows are counted as in a spreadsheet.
- Reading a whole folder only tells how many templates have mistakes. Open the file with Add template → Import file to see them.

## Use a template in HotA or HD (in testing)

Export template can also write the table formats of the original game. Only one template has been tried in each format, and both generated a map. `rmg.txt` is for Shadow of Death; HotA does not list it. Shadow of Death with HD Mod has not been tested, so please report what happens if you try it.

| | `rmg.txt` | `.h3t` |
|---|---|---|
| Game | Shadow of Death or Complete with HD Mod | Horn of the Abyss, with or without HD Mod |
| Layout | Original, 85 columns | HotA 1.7, 138 columns |
| Where to put it, in the game folder | `_HD3_Data/Templates/<template name>/rmg.txt` | `HotA_RMGTemplates/<template name>.h3t` |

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
| Cove, Factory, and the Highlands and Wasteland terrains | No | Yes, in zones that name them |
| Battle round limit | No | Yes |
| Other game settings | No | No |
| Custom objects, other mod content | No | No |
| Sealed zones | As treasure zones | As treasure zones |
| One-way portals | As normal links | As two-way portals |
| Links that push apart, town hints, zone layout and unguarded town options | No | No |
| Allowed water types | No, choose water in the game | No, choose water in the game |
| Names and descriptions with letters other than English | Name exported as it is, the game may not show it correctly | Exported as they are, the game may not show them correctly |

- Before exporting, the page lists the settings of the open template that the chosen format cannot hold.
- The order of the four joining percentages in `.h3t` is an assumption. Whether other HotA versions read the 1.7 layout has not been checked.
- VCMI's templates leave out some values of the original ones, such as mine density, so exporting them does not restore the original file.
- Ask the author before you publish a converted template that someone else made.

This tool is unofficial and is not connected with the HotA or HD Mod teams.
