# Menu Scan Proof

[Open the test sheet maker](https://kanokeine.github.io/menu-qr-print-test/#en) · [简体中文](https://kanokeine.github.io/menu-qr-print-test/#zh) · [Chinese guide](GUIDE-ZH.md) · [Download the standalone HTML](https://github.com/KanoKeine/menu-qr-print-test/releases/download/v1.0.0/Menu-Scan-Proof-1.0.html)

Make a one-page QR code print test for a restaurant menu. Print one public link at three physical sizes and two error correction levels, then record which combinations actually open the right menu from the table.

![Six QR codes and a ruler on a sample test sheet](art/menu-proof.jpg)

## A five-minute check before ordering signs

1. Replace the example with your public HTTPS menu link. Use a permanent URL that diners can open without signing in. Check the encoded destination, especially if characters were converted.
2. Choose A4 or US Letter and enter the printer's resolution. Start with 24, 34 and 46 mm. Each size includes the white margin. Press **Update proof**.
3. Save the blank PDF and print one side at 100% on your final paper. Turn off scaling and fit-to-page. Measure between the end ticks on the 50 mm ruler. Enter that length in the test log.
4. Cover the other five codes. Try one close scan, one from a normal seat and one at an angle under the light. Mark a pass only when the **correct menu** opens. Repeat on a second phone.
5. Save the log as CSV or export a marked PDF. To take a selected code into a layout, save the SVG without cropping its white edge. Test the finished layout again.

**Example.** A3 is 46 mm at correction level M with the default settings. B3 uses Q at the same physical size. Compare the two under the actual laminate. The extra redundancy of Q can make individual squares smaller.

## Reading the results

The tool adds four white modules per side. For a symbol with `n` modules across, the module pitch in mm is `outer width / (n + 8)`. Estimated dots per module are `pitch × printer DPI / 25.4`. For a measured paper length of 49 mm, the actual scale is `49 / 50 = 98%`. In this case, print again at actual size.

A shortlist requires a custom URL, a measured scale within 1% of nominal, three recorded passes on one code and an estimated four dots per module after scaling. The smallest passing outer width wins, with M listed first on ties. These are workflow choices. Ink spread, glare, lenses, viewing distance and URL availability all matter. Screen previews are scaled.

See DENSO WAVE on [module size](https://www.qrcode.com/en/howto/cell.html) and [the required clear area](https://www.qrcode.com/en/howto/code.html/index.html).

## Data and limits

- One address at a time, up to 420 bytes after URL serialization. Public domain name and standard HTTPS port required. The tool filters common local names and IPs. It cannot verify ownership, DNS, safety or reachability.
- Enter three increasing widths between 12 and 50 mm with up to one decimal place. Use 100–2400 DPI. Separate scans from different print jobs.
- The app makes no network calls with the address. It stores no settings in local storage. External links open only on request. The hosting service can receive ordinary page requests. Use the standalone file to work offline.
- **PDF and SVG files encode the full link.** Never enter private tokens or one-time links. The CSV omits URL and hostname. The short sheet ID helps pair files and is unsuitable for authentication. The marked PDF includes test marks. The CSV includes scale and adjusted dimensions. Export before closing the tab.
- QR Code is a registered trademark of DENSO WAVE INCORPORATED in Japan and other countries.

## Need a set of numbered table tents?

[Make two table tents free](https://kanokeine-workshop.pages.dev/qr-menu-table-tent-maker). Our optional [Table Tent Studio batch version](https://kanokeine-tools-shop.fourthwall.com/products/qr-menu-table-tents-bulk-table-links-table-tent-studio?utm_source=menu_scan_proof&utm_medium=free_tool&utm_campaign=table_tent_studio) lays out up to 200 tables, checks duplicates and supports individual reprints. It uses **46 mm / M** and accepts up to 106 URL bytes with hostnames up to 64 characters. Check the free two-table version first, as this proof tool permits longer links.

## Build and verify

Use Node 20 or newer. The runtime library and prebuilt print layers are included.

```sh
node build.cjs
npm ci --ignore-scripts
npm test
```

Open `docs/index.html` or `dist/Menu-Scan-Proof-1.0.html`. The HTML is identical in either location. The release ZIP also has `index.html` at its root and four example worksheets in `examples/`. [Release files and SHA-256 checksums](https://github.com/KanoKeine/menu-qr-print-test/releases/tag/v1.0.0).

The Node suite checks the vendored library against the pinned npm version, decodes the generated matrices independently with jsQR and exercises both languages, invalidation and file downloads in jsdom. To test vector PDF output independently, use a separate Python environment with Python 3.12 or newer.

```sh
python3 -m venv .venv
. .venv/bin/activate
python3 -m pip install -r test/requirements.txt
python3 test/paper.py
```

The PDF suite generates 12 sheets. It checks page geometry with pypdf, renders with PDFium at 300 or 600 DPI, decodes 72 cropped symbols with ZXing-C++, measures their white margins and verifies 216 test mark positions. These tests simulate digital output. Please verify your own print in person.

To regenerate the static templates, obtain [Noto Sans SC variable TTF](https://raw.githubusercontent.com/google/fonts/main/ofl/notosanssc/NotoSansSC%5Bwght%5D.ttf) matching the SHA-256 in `templates/make.py`, then run `python3 templates/make.py /path/to/font.ttf` and `node build.cjs`. Font subsetting is performed only at build time.

## Credits and licensing

The application and original layout are [MIT licensed](LICENSE). QR encoding uses [qrcode-generator 2.0.4](vendor/QR-LICENSE.txt) by Kazuhiko Arase. Chinese print layers embed a subset of Noto Sans SC under the [SIL Open Font License 1.1](vendor/OFL.txt). Our separate paid product is distributed independently.
