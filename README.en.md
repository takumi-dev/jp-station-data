# jp-station-data

Offline Japanese station snapshot with identifiers, spellings and lines. MLIT N02-25, as of 2025-12-31. [日本語](README.md)

Use `railSections()` from [jp-rail-data](https://github.com/takumi-dev/jp-rail-data/blob/main/README.en.md#usage) to get the coordinates of each section of track.

## What you can build

- **Look up a station by name.** Find a station by name and prefecture and get its lines and coordinates.
- **Plot station markers.** Place pins at station reference points and show operators and lines when a pin is selected.
- **Create a station selector.** List stations on a chosen line with kana readings where available.

## Usage

### Installation

```sh
npm install jp-station-data
```

### Example · Look up Ueno Station

Search by both station name and prefecture to distinguish stations that share a name.

```ts
import { stations } from 'jp-station-data'

const list = stations()
console.log(list.length) // => 9043
const ueno = list.find(s => s.name === '上野' && s.prefecture === '東京都')
console.log(ueno)
```

The first call decodes the entire dataset. Subsequent calls share the cached array across consumers of the same module. Treat the array and its contents as read-only. The code is MIT licensed. Keep the separate [data attribution](NOTICE.md) with any derivative.

## Data structure

`stations()` returns a `readonly Station[]`. **Each object represents one station**, with all its serving lines grouped in `lines`.

| Property | Type | Description |
| --- | --- | --- |
| `id` | `string` | Unique station ID within this edition. It can refer to a different station in another edition |
| `name` | `string` | Station name |
| `lat` | `number` | Latitude of the station reference point in degrees |
| `lng` | `number` | Longitude of the station reference point in degrees |
| `lines` | `readonly StationLine[]` | Each entry is `{ operator: string, name: string }` with the operator and line name |
| `prefecture` | `string` | Prefecture estimated from the reference point |
| `kana` | Optional `string` | Kana reading, or `undefined` if unavailable |
| `roman` | Optional `string` | Romanization, or `undefined` if unavailable |
| `prefectureMethod` | Optional `'polygon'` or `'nearest'` | `'polygon'` for containment and `'nearest'` for a nearest-boundary estimate |

Use `ueno?.name` for the station name and `ueno?.lines[0]?.name` for the first line name. For GeoJSON, use `[ueno.lng, ueno.lat]` in that order.

### Example result for Ueno Station

```json
{
  "id": "g:N02:003505:上野",
  "name": "上野",
  "lat": 35.7115793,
  "lng": 139.7769955,
  "lines": [
    {"operator": "東京地下鉄", "name": "2号線日比谷線"},
    {"operator": "東京地下鉄", "name": "3号線銀座線"},
    {"operator": "東日本旅客鉄道", "name": "東北新幹線"},
    {"operator": "東日本旅客鉄道", "name": "東北線"}
  ],
  "prefecture": "東京都",
  "kana": "うえの",
  "roman": "Ueno",
  "prefectureMethod": "polygon"
}
```

## Rebuild the station data

The package already contains the data. You can reproduce `snapshot.js` offline from the 9,043 reviewed records in `data/stations.json`.

### 1. Prepare the source tree

Get the full repository and work from its root, where you can find `data/stations.json`, `tool/stations.py` and `package.json`. The npm package omits the source JSON, generator and tests. Use Python 3.10 or later for generation and Node.js 22 or 24 with npm for verification. No extra packages or MLIT downloads are needed. Save any local edits to `snapshot.js` before continuing because the generator overwrites it.

### 2. Generate the module

```sh
python3 tool/stations.py
```

The script finishes silently on success. It checks that the first field of each row is a unique station ID, then writes compact JSON to the `stationData` string in `snapshot.js`, preserving row and field order.

- For `FileNotFoundError`, check the working directory and confirm that `data/stations.json` exists.
- For `AssertionError`, look for duplicate IDs. Distinct stations can share a name, so avoid merging rows by name alone.

### 3. Verify the result

```sh
npm test
```

Both snapshot tests should pass. They check the file digest, exact correspondence with the source JSON, 9,043 unique station IDs, station names, coordinate ranges and the presence of line information for each station.

### Updating the underlying station list

The generator starts from the reviewed JSON. This repository does not include the pipeline that combines the following sources into `data/stations.json`. See the [attribution](NOTICE.md) for source revisions and processing details.

| Fields | How this edition was assembled |
| --- | --- |
| ID, name, coordinates and lines | Group MLIT N02-25 stations using the rules from `jp-nearest-station` v0.2.0, including selected merges at Tokyo, Musashi-Kosugi and Ikebukuro. |
| Kana and romanization | Match group code and station name against [japan-railway-stations](https://github.com/mwalker/japan-railway-stations). |
| Prefecture and containment flag | Check whether the reference point falls inside a prefecture using [japan-topography](https://github.com/smartnews-smri/japan-topography). For points outside all polygons, estimate the prefecture from the nearest boundary. |

## Updating to a new annual edition

The station list stays on its current edition until you replace it. When a new edition becomes available, keep the old `data/stations.json` and `snapshot.js` and work in a separate copy.

### 1. Prepare the new station list

Find the nationwide release for the target year in the [MLIT railway data table](https://nlftp.mlit.go.jp/ksj/gml/datalist/KsjTmplt-N02-2025.html). Check the reference date, station field definitions and terms. Record the ZIP digest and the revisions used for readings and administrative boundaries. Align reference dates with `jp-rail-data` when using both packages.

Combine the sources separately as described above, preserving the order and types of the nine fields. Check readings for new stations, prefecture estimates near boundaries and whether the merge rules at Tokyo, Musashi-Kosugi and Ikebukuro still apply.

### 2. Compare stations across editions

Station and group codes can change between years. Review these cases before replacing `data/stations.json`.

- **Unchanged IDs** can be reassigned. Compare names, operators, lines and coordinates to confirm station identity.
- **Added or removed IDs** may indicate openings, closures, renamings, relocations, merges, splits or code changes. Check namesakes against lines and locations.
- If consumers store station IDs, prepare a mapping between editions. Store the reference date or package version alongside each ID. Ask users to select a station again when the mapping is ambiguous.

### 3. Update the tests and both READMEs

After saving the updated station list, rebuild the module.

```sh
python3 tool/stations.py
```

First update the edition, source URL, `MLIT N02-YY, as of YYYY-MM-DD.` line, ZIP filename and digest, terms and processing in `NOTICE.md`. Record revisions of the reading and boundary data too. From the repository root, preview the edition, reference date, generated `snapshot.js` digest, counts and affected files without writing anything.

```sh
npm run data:update -- --dry-run
```

Reconcile the station total with the old count plus additions minus removals. After review, update the digest and counts in `test/snapshot.test.mjs` and the edition, date, counts and count comments in both READMEs. Downloading, rebuilding, editing the attribution and bumping the version are separate steps.

```sh
npm run data:update
npm test
git diff -- test/snapshot.test.mjs README.md README.en.md NOTICE.md
```

Run the example again and refresh the sample JSON if the result has changed.

### 4. Verify consumers

If the download URL or archive layout changed, adjust the links and instructions. Bump this package’s version, then update the dependency and lockfile in each repository below. Run `npm test` and `npm run demo` in each.

- [jp-station-resolver](https://github.com/takumi-dev/jp-station-resolver) — Check the IDs returned for new and renamed stations.
- [jp-station-autocomplete](https://github.com/takumi-dev/jp-station-autocomplete) — Check suggestions for station names and readings.
- [jp-station-picker](https://github.com/takumi-dev/jp-station-picker) — Check selection by prefecture, operator and line.
- [jp-station-catchment](https://github.com/takumi-dev/jp-station-catchment) — Compare station locations with the areas on the map.

## Package name migration

From v0.2.1, the npm name is `jp-station-data`. Station data and the public API are identical to the old scoped v0.2.0 release. Use the new name for new installations.
