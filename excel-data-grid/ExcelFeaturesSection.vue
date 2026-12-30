<template>
  <section
    id="excel-features"
    style="
      background: var(--ef-section, #ffffff);
      border-bottom: 1px solid var(--ef-eeefec, #eeefec);
    "
  >
    <div style="max-width: 1200px; margin: 0 auto; padding: 104px 40px">
      <div
        style="
          display: flex;
          justify-content: space-between;
          align-items: flex-end;
          gap: 24px;
          flex-wrap: wrap;
          margin-bottom: 48px;
        "
      >
        <div>
          <div
            class="mono"
            style="font-size: 13px; color: var(--ef-0b7a46, #0b7a46); margin-bottom: 10px"
          >
            Excel capabilities
          </div>
          <h2
            style="
              margin: 0;
              font-size: 36px;
              line-height: 44px;
              font-weight: 500;
              letter-spacing: -0.7px;
              max-width: 640px;
            "
          >
            Excel features your users already expect
          </h2>
          <p
            style="
              margin: 12px 0 0;
              font-size: 16px;
              line-height: 26px;
              color: var(--ef-565e5b, #565e5b);
              max-width: 600px;
            "
          >
            Explore the spreadsheet features available in RevoGrid, then try
            them in the workbook.
          </p>
        </div>
        <div
          class="feature-tier-legend"
          style="
            display: flex;
            flex-direction: column;
            gap: 10px;
            padding: 16px 18px;
            border-radius: 14px;
            background: var(--ef-f7f8f6, #f7f8f6);
            font-size: 13px;
            line-height: 20px;
            color: var(--ef-565e5b, #565e5b);
            min-width: 260px;
          "
        >
          <span style="display: flex; align-items: center; gap: 10px"
            ><span class="feature-tier-badge">Free</span>Free and open source, MIT</span
          >
          <span style="display: flex; align-items: center; gap: 10px"
            ><span class="feature-tier-badge feature-tier-badge--pro">Pro</span>Included in the 30-day trial</span
          >
          <a
            href="#matrix"
            style="
              margin-top: 0;
              padding-top: 0;
              font-weight: 500;
            "
            >Compare Core and Pro →</a
          >
        </div>
      </div>

      <div
        class="three"
        style="
          display: grid;
          grid-template-columns: repeat(3, minmax(0, 1fr));
          gap: 20px;
        "
      >
        <!-- Formulas -->
        <article
          style="
            border: 1px solid var(--ef-e6e7e4, #e6e7e4);
            border-radius: 16px;
            background: var(--ef-ffffff, #ffffff);
            overflow: hidden;
            display: flex;
            flex-direction: column;
          "
        >
          <div
            style="
              height: 200px;
              padding: 22px;
              box-sizing: border-box;
              background: var(--ef-f7f8f6, #f7f8f6);
              border-bottom: 1px solid var(--ef-eeefec, #eeefec);
              font-size: 12px;
            "
          >
            <div
              class="mono"
              style="
                display: flex;
                gap: 8px;
                align-items: center;
                background: var(--ef-ffffff, #ffffff);
                border: 1px solid var(--ef-a9d9bf, #a9d9bf);
                box-shadow: 0 0 0 3px var(--ef-eaf7ef, #eaf7ef);
                border-radius: 8px;
                padding: 9px 12px;
              "
            >
              <span style="color: var(--ef-0f8f59, #0f8f59); font-style: italic">fx</span
              ><span
                >=SU<span
                  class="a-blink"
                  style="
                    display: inline-block;
                    width: 1px;
                    height: 13px;
                    background: var(--ef-101312, #101312);
                    vertical-align: -2px;
                  "
                ></span
              ></span>
            </div>
            <div
              class="mono a-drop"
              style="
                margin-top: 6px;
                width: 78%;
                background: var(--ef-ffffff, #ffffff);
                border: 1px solid var(--ef-e6e7e4, #e6e7e4);
                border-radius: 8px;
                overflow: hidden;
                box-shadow: 0 8px 20px rgba(16, 19, 18, 0.08);
              "
            >
              <div
                style="
                  display: flex;
                  justify-content: space-between;
                  padding: 8px 12px;
                  background: var(--ef-eaf7ef, #eaf7ef);
                "
              >
                <span style="color: var(--ef-0b6b3d, #0b6b3d)">SUM</span
                ><span style="color: var(--ef-3f6b52, #3f6b52)">math</span>
              </div>
              <div
                style="
                  display: flex;
                  justify-content: space-between;
                  padding: 8px 12px;
                "
              >
                <span>SUMIF</span><span style="color: var(--ef-6b726f, #6b726f)">math</span>
              </div>
              <div
                style="
                  display: flex;
                  justify-content: space-between;
                  padding: 8px 12px;
                "
              >
                <span>SUMPRODUCT</span><span style="color: var(--ef-6b726f, #6b726f)">math</span>
              </div>
            </div>
          </div>
          <div
            style="
              padding: 20px 22px 22px;
              display: flex;
              flex-direction: column;
              gap: 8px;
              flex: 1 1 auto;
            "
          >
            <div
              style="
                display: flex;
                justify-content: space-between;
                align-items: center;
              "
            >
              <h3
                style="
                  margin: 0;
                  font-size: 18px;
                  line-height: 26px;
                  font-weight: 500;
                "
              >
                Formulas
              </h3>
              <span class="feature-tier-badge feature-tier-badge--pro">Pro</span>
            </div>
            <p
              style="
                margin: 0;
                font-size: 14px;
                line-height: 22px;
                color: var(--ef-565e5b, #565e5b);
              "
            >
              100+ Excel-like functions with autocomplete, a formula bar, named
              ranges and clickable references.
            </p>
            <a
              href="#excel-workbook"
              style="
                margin-top: auto;
                padding-top: 10px;
                font-size: 14px;
                font-weight: 500;
              "
              >Try formulas in the workbook →</a
            >
          </div>
        </article>

        <!-- Multiple worksheets -->
        <article
          style="
            border: 1px solid var(--ef-e6e7e4, #e6e7e4);
            border-radius: 16px;
            background: var(--ef-ffffff, #ffffff);
            overflow: hidden;
            display: flex;
            flex-direction: column;
          "
        >
          <div
            style="
              height: 200px;
              padding: 22px;
              box-sizing: border-box;
              background: var(--ef-f7f8f6, #f7f8f6);
              border-bottom: 1px solid var(--ef-eeefec, #eeefec);
              display: flex;
              flex-direction: column;
              justify-content: flex-end;
              font-size: 12px;
            "
          >
            <div style="position: relative; height: 110px">
              <div
                style="
                  position: absolute;
                  left: 24px;
                  right: 0;
                  top: 0;
                  height: 84px;
                  border-radius: 8px;
                  background: var(--ef-fdf6ea, #fdf6ea);
                  border: 1px solid var(--ef-f1ddba, #f1ddba);
                "
              ></div>
              <div
                style="
                  position: absolute;
                  left: 12px;
                  right: 12px;
                  top: 10px;
                  height: 84px;
                  border-radius: 8px;
                  background: var(--ef-f4f5f3, #f4f5f3);
                  border: 1px solid var(--ef-e1e3df, #e1e3df);
                "
              ></div>
              <div
                class="mono"
                style="
                  position: absolute;
                  left: 0;
                  right: 24px;
                  top: 22px;
                  height: 84px;
                  box-sizing: border-box;
                  border-radius: 8px;
                  background: var(--ef-ffffff, #ffffff);
                  border: 1px solid var(--ef-e1e3df, #e1e3df);
                  padding: 12px;
                  display: flex;
                  flex-direction: column;
                  gap: 8px;
                  box-shadow: 0 6px 16px rgba(16, 19, 18, 0.06);
                "
              >
                <span style="color: var(--ef-6b726f, #6b726f)">Summary!E8</span>
                <span
                  >=Revenue!E8 −
                  <span
                    class="a-glow"
                    style="
                      color: var(--ef-8a4b00, #8a4b00);
                      background: var(--ef-fdf0dc, #fdf0dc);
                      padding: 0 3px;
                      border-radius: 3px;
                    "
                    >Costs!E8</span
                  ></span
                >
              </div>
            </div>
            <div style="display: flex; gap: 4px; margin-top: 12px">
              <span
                style="
                  padding: 5px 12px;
                  border-radius: 6px;
                  background: var(--ef-ffffff, #ffffff);
                  border: 1px solid var(--ef-e1e3df, #e1e3df);
                  font-weight: 500;
                "
                >Summary</span
              >
              <span style="padding: 5px 12px; color: var(--ef-565e5b, #565e5b)">Revenue</span>
              <span
                style="
                  padding: 5px 12px;
                  color: var(--ef-8a4b00, #8a4b00);
                  background: var(--ef-fdf0dc, #fdf0dc);
                  border-radius: 6px;
                "
                >Costs</span
              >
            </div>
          </div>
          <div
            style="
              padding: 20px 22px 22px;
              display: flex;
              flex-direction: column;
              gap: 8px;
              flex: 1 1 auto;
            "
          >
            <div
              style="
                display: flex;
                justify-content: space-between;
                align-items: center;
              "
            >
              <h3
                style="
                  margin: 0;
                  font-size: 18px;
                  line-height: 26px;
                  font-weight: 500;
                "
              >
                Multiple worksheets
              </h3>
              <span class="feature-tier-badge feature-tier-badge--pro">Pro</span>
            </div>
            <p
              style="
                margin: 0;
                font-size: 14px;
                line-height: 22px;
                color: var(--ef-565e5b, #565e5b);
              "
            >
              Add, rename and switch sheets. References across them stay in sync
              on every edit.
            </p>
            <a
              href="#excel-workbook"
              style="
                margin-top: auto;
                padding-top: 10px;
                font-size: 14px;
                font-weight: 500;
              "
              >Try worksheets in the workbook →</a
            >
          </div>
        </article>

        <!-- Excel compatibility -->
        <article
          style="
            border: 1px solid var(--ef-e6e7e4, #e6e7e4);
            border-radius: 16px;
            background: var(--ef-ffffff, #ffffff);
            overflow: hidden;
            display: flex;
            flex-direction: column;
          "
        >
          <div
            style="
              height: 200px;
              padding: 22px;
              box-sizing: border-box;
              background: var(--ef-f7f8f6, #f7f8f6);
              border-bottom: 1px solid var(--ef-eeefec, #eeefec);
              display: flex;
              flex-direction: column;
              justify-content: center;
              gap: 14px;
              font-size: 12px;
            "
          >
            <div style="display: flex; align-items: center; gap: 8px">
              <span
                class="mono"
                style="
                  display: flex;
                  align-items: center;
                  gap: 6px;
                  padding: 10px;
                  background: var(--ef-ffffff, #ffffff);
                  border: 1px solid var(--ef-e6e7e4, #e6e7e4);
                  border-radius: 10px;
                "
                ><svg
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="var(--ef-0f8f59, #0F8F59)"
                  stroke-width="1.8"
                  stroke-linejoin="round"
                  aria-hidden="true"
                >
                  <path d="M6 3h8l4 4v14H6z"></path>
                  <path d="M14 3v4h4M9 12l4 5m0-5-4 5"></path></svg
                >in.xlsx</span
              >
              <span
                class="a-flow"
                style="
                  flex: 1 1 auto;
                  height: 1px;
                  background-image: repeating-linear-gradient(
                    90deg,
                    var(--ef-7cc9a0, #7cc9a0) 0 6px,
                    transparent 6px 12px
                  );
                "
              ></span>
              <span
                style="
                  padding: 10px 12px;
                  background: #101312;
                  color: #ffffff;
                  border-radius: 10px;
                "
                >Your app</span
              >
              <span
                class="a-flow"
                style="
                  flex: 1 1 auto;
                  height: 1px;
                  background-image: repeating-linear-gradient(
                    90deg,
                    var(--ef-7cc9a0, #7cc9a0) 0 6px,
                    transparent 6px 12px
                  );
                "
              ></span>
              <span
                class="mono"
                style="
                  display: flex;
                  align-items: center;
                  gap: 6px;
                  padding: 10px;
                  background: var(--ef-ffffff, #ffffff);
                  border: 1px solid var(--ef-e6e7e4, #e6e7e4);
                  border-radius: 10px;
                "
                ><svg
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="var(--ef-0f8f59, #0F8F59)"
                  stroke-width="1.8"
                  stroke-linejoin="round"
                  aria-hidden="true"
                >
                  <path d="M6 3h8l4 4v14H6z"></path>
                  <path d="M14 3v4h4M9 12l4 5m0-5-4 5"></path></svg
                >out.xlsx</span
              >
            </div>
            <div
              class="mono"
              style="display: flex; gap: 6px; flex-wrap: wrap; color: var(--ef-3f6b52, #3f6b52)"
            >
              <span
                style="
                  padding: 3px 8px;
                  border-radius: 999px;
                  background: var(--ef-eaf7ef, #eaf7ef);
                "
                >formulas</span
              >
              <span
                style="
                  padding: 3px 8px;
                  border-radius: 999px;
                  background: var(--ef-eaf7ef, #eaf7ef);
                "
                >styles</span
              >
              <span
                style="
                  padding: 3px 8px;
                  border-radius: 999px;
                  background: var(--ef-eaf7ef, #eaf7ef);
                "
                >merged cells</span
              >
              <span
                style="
                  padding: 3px 8px;
                  border-radius: 999px;
                  background: var(--ef-eaf7ef, #eaf7ef);
                "
                >sheets</span
              >
            </div>
          </div>
          <div
            style="
              padding: 20px 22px 22px;
              display: flex;
              flex-direction: column;
              gap: 8px;
              flex: 1 1 auto;
            "
          >
            <div
              style="
                display: flex;
                justify-content: space-between;
                align-items: center;
              "
            >
              <h3
                style="
                  margin: 0;
                  font-size: 18px;
                  line-height: 26px;
                  font-weight: 500;
                "
              >
                Excel compatibility
              </h3>
              <span class="feature-tier-badge feature-tier-badge--pro">Pro</span>
            </div>
            <p
              style="
                margin: 0;
                font-size: 14px;
                line-height: 22px;
                color: var(--ef-565e5b, #565e5b);
              "
            >
              Work with Excel files in your product using import and export
              capabilities.
            </p>
            <a
              href="#excel-workbook"
              style="
                margin-top: auto;
                padding-top: 10px;
                font-size: 14px;
                font-weight: 500;
              "
              >Explore the workbook →</a
            >
          </div>
        </article>

        <!-- Spreadsheet editing -->
        <article
          style="
            border: 1px solid var(--ef-e6e7e4, #e6e7e4);
            border-radius: 16px;
            background: var(--ef-ffffff, #ffffff);
            overflow: hidden;
            display: flex;
            flex-direction: column;
          "
        >
          <div
            style="
              height: 200px;
              padding: 22px;
              box-sizing: border-box;
              background: var(--ef-f7f8f6, #f7f8f6);
              border-bottom: 1px solid var(--ef-eeefec, #eeefec);
              display: flex;
              flex-direction: column;
              align-items: center;
              justify-content: center;
              gap: 14px;
              font-size: 12px;
            "
          >
            <div
              class="mono"
              style="
                position: relative;
                display: grid;
                grid-template-columns: repeat(4, 62px);
                background: var(--ef-ffffff, #ffffff);
                border: 1px solid var(--ef-e6e7e4, #e6e7e4);
                border-radius: 8px;
              "
            >
              <span
                style="
                  padding: 9px;
                  background: var(--ef-e3f6ec, #e3f6ec);
                  border-radius: 7px 0 0 0;
                "
                >Jan</span
              ><span style="padding: 9px; background: var(--ef-f2fbf6, #f2fbf6); color: var(--ef-0b6b3d, #0b6b3d)"
                >Feb</span
              ><span style="padding: 9px; background: var(--ef-f2fbf6, #f2fbf6); color: var(--ef-0b6b3d, #0b6b3d)"
                >Mar</span
              ><span
                style="
                  padding: 9px;
                  background: var(--ef-f2fbf6, #f2fbf6);
                  color: var(--ef-0b6b3d, #0b6b3d);
                  border-radius: 0 7px 0 0;
                "
                >Apr</span
              >
              <span
                style="
                  padding: 9px;
                  background: var(--ef-e3f6ec, #e3f6ec);
                  border-radius: 0 0 0 7px;
                "
                >100</span
              ><span style="padding: 9px; background: var(--ef-f2fbf6, #f2fbf6); color: var(--ef-0b6b3d, #0b6b3d)"
                >110</span
              ><span style="padding: 9px; background: var(--ef-f2fbf6, #f2fbf6); color: var(--ef-0b6b3d, #0b6b3d)"
                >120</span
              ><span
                style="
                  padding: 9px;
                  background: var(--ef-f2fbf6, #f2fbf6);
                  color: var(--ef-0b6b3d, #0b6b3d);
                  border-radius: 0 0 7px 0;
                "
                >130</span
              >
              <span
                style="
                  position: absolute;
                  inset: -1px;
                  border: 2px dashed var(--ef-16c47f, #16c47f);
                  border-radius: 8px;
                  pointer-events: none;
                "
              ></span>
              <span
                class="a-nudge"
                style="
                  position: absolute;
                  right: -5px;
                  bottom: -5px;
                  width: 8px;
                  height: 8px;
                  background: var(--ef-0f8f59, #0f8f59);
                  border: 1.5px solid var(--ef-ffffff, #ffffff);
                "
              ></span>
            </div>
            <div
              class="mono"
              style="
                display: flex;
                gap: 6px;
                color: var(--ef-565e5b, #565e5b);
                flex-wrap: wrap;
                justify-content: center;
              "
            >
              <span
                style="
                  padding: 3px 8px;
                  border-radius: 6px;
                  border: 1px solid var(--ef-e1e3df, #e1e3df);
                  background: var(--ef-ffffff, #ffffff);
                "
                >⌘C</span
              >
              <span
                style="
                  padding: 3px 8px;
                  border-radius: 6px;
                  border: 1px solid var(--ef-e1e3df, #e1e3df);
                  background: var(--ef-ffffff, #ffffff);
                "
                >⌘V</span
              >
              <span
                style="
                  padding: 3px 8px;
                  border-radius: 6px;
                  border: 1px solid var(--ef-e1e3df, #e1e3df);
                  background: var(--ef-ffffff, #ffffff);
                "
                >⌘Z</span
              >
              <span
                style="
                  padding: 3px 8px;
                  border-radius: 6px;
                  border: 1px solid var(--ef-e1e3df, #e1e3df);
                  background: var(--ef-ffffff, #ffffff);
                "
                >drag to fill</span
              >
            </div>
          </div>
          <div
            style="
              padding: 20px 22px 22px;
              display: flex;
              flex-direction: column;
              gap: 8px;
              flex: 1 1 auto;
            "
          >
            <div
              style="
                display: flex;
                justify-content: space-between;
                align-items: center;
              "
            >
              <h3
                style="
                  margin: 0;
                  font-size: 18px;
                  line-height: 26px;
                  font-weight: 500;
                "
              >
                Spreadsheet editing
              </h3>
              <span class="feature-tier-badge">Free + Pro</span>
            </div>
            <p
              style="
                margin: 0;
                font-size: 14px;
                line-height: 22px;
                color: var(--ef-565e5b, #565e5b);
              "
            >
              Excel clipboard and range selection in Core. Smart autofill,
              multi-range and undo/redo in Pro.
            </p>
            <a
              href="#excel-workbook"
              style="
                margin-top: auto;
                padding-top: 10px;
                font-size: 14px;
                font-weight: 500;
              "
              >Try editing in the workbook →</a
            >
          </div>
        </article>

        <!-- Formatting -->
        <article
          style="
            border: 1px solid var(--ef-e6e7e4, #e6e7e4);
            border-radius: 16px;
            background: var(--ef-ffffff, #ffffff);
            overflow: hidden;
            display: flex;
            flex-direction: column;
          "
        >
          <div
            style="
              height: 200px;
              padding: 22px;
              box-sizing: border-box;
              background: var(--ef-f7f8f6, #f7f8f6);
              border-bottom: 1px solid var(--ef-eeefec, #eeefec);
              display: flex;
              flex-direction: column;
              align-items: center;
              justify-content: center;
              gap: 12px;
              font-size: 12px;
            "
          >
            <div
              class="mono"
              style="
                display: grid;
                grid-template-columns: 110px 70px 70px;
                background: var(--ef-ffffff, #ffffff);
                border: 1px solid var(--ef-e6e7e4, #e6e7e4);
                border-radius: 8px;
                overflow: hidden;
              "
            >
              <span
                style="
                  padding: 9px;
                  grid-row: span 2;
                  display: flex;
                  align-items: center;
                  justify-content: center;
                  background: var(--ef-f4f5f3, #f4f5f3);
                  border-right: 1px solid var(--ef-e6e7e4, #e6e7e4);
                "
                >Q3 · merged</span
              >
              <span
                style="
                  padding: 9px;
                  text-align: right;
                  background: var(--ef-c9edd8, #c9edd8);
                  color: var(--ef-0b6b3d, #0b6b3d);
                "
                >+15.7%</span
              ><span
                class="a-flash"
                style="
                  padding: 9px;
                  text-align: right;
                  background: var(--ef-fcebe7, #fcebe7);
                  color: var(--ef-a8331f, #a8331f);
                "
                >−1.5%</span
              >
              <span
                style="
                  padding: 9px;
                  text-align: right;
                  background: var(--ef-eef8f2, #eef8f2);
                  color: var(--ef-0b6b3d, #0b6b3d);
                "
                >+3.6%</span
              ><span
                style="
                  padding: 9px;
                  text-align: right;
                  background: var(--ef-ddf3e6, #ddf3e6);
                  color: var(--ef-0b6b3d, #0b6b3d);
                "
                >+11.8%</span
              >
            </div>
            <div
              style="
                display: flex;
                align-items: center;
                gap: 8px;
                padding: 6px 10px;
                border-radius: 8px;
                background: var(--ef-ffffff, #ffffff);
                border: 1px solid var(--ef-e6e7e4, #e6e7e4);
                color: var(--ef-3c3c43, #3c3c43);
              "
            >
              <span>Rule</span
              ><span
                class="mono"
                style="
                  padding: 2px 6px;
                  border-radius: 4px;
                  background: var(--ef-f4f5f3, #f4f5f3);
                "
                >value &lt; 0</span
              ><span aria-hidden="true">→</span
              ><span
                style="
                  width: 14px;
                  height: 14px;
                  border-radius: 3px;
                  background: var(--ef-fcebe7, #fcebe7);
                  border: 1px solid var(--ef-f2c2b8, #f2c2b8);
                "
              ></span>
            </div>
          </div>
          <div
            style="
              padding: 20px 22px 22px;
              display: flex;
              flex-direction: column;
              gap: 8px;
              flex: 1 1 auto;
            "
          >
            <div
              style="
                display: flex;
                justify-content: space-between;
                align-items: center;
              "
            >
              <h3
                style="
                  margin: 0;
                  font-size: 18px;
                  line-height: 26px;
                  font-weight: 500;
                "
              >
                Formatting
              </h3>
              <span class="feature-tier-badge feature-tier-badge--pro">Pro</span>
            </div>
            <p
              style="
                margin: 0;
                font-size: 14px;
                line-height: 22px;
                color: var(--ef-565e5b, #565e5b);
              "
            >
              Conditional rules, cell styles, number formats, validation and
              merged cells.
            </p>
            <a
              href="#excel-workbook"
              style="
                margin-top: auto;
                padding-top: 10px;
                font-size: 14px;
                font-weight: 500;
              "
              >Try formatting in the workbook →</a
            >
          </div>
        </article>

        <!-- Large datasets -->
        <article
          style="
            border: 1px solid var(--ef-e6e7e4, #e6e7e4);
            border-radius: 16px;
            background: var(--ef-ffffff, #ffffff);
            overflow: hidden;
            display: flex;
            flex-direction: column;
          "
        >
          <div
            style="
              height: 200px;
              padding: 22px;
              box-sizing: border-box;
              background: var(--ef-f7f8f6, #f7f8f6);
              border-bottom: 1px solid var(--ef-eeefec, #eeefec);
              display: flex;
              gap: 8px;
              font-size: 12px;
            "
          >
            <div
              class="mono"
              style="
                flex: 1 1 auto;
                background: var(--ef-ffffff, #ffffff);
                border: 1px solid var(--ef-e6e7e4, #e6e7e4);
                border-radius: 8px;
                overflow: hidden;
                display: flex;
                flex-direction: column;
              "
            >
              <div
                style="
                  display: flex;
                  padding: 7px 10px;
                  border-bottom: 1px solid var(--ef-eeefec, #eeefec);
                  color: var(--ef-6b726f, #6b726f);
                "
              >
                <span style="width: 66px">row</span
                ><span style="flex: 1 1 auto">txn</span><span>amount</span>
              </div>
              <div
                style="
                  display: flex;
                  padding: 7px 10px;
                  border-bottom: 1px solid var(--ef-f2f3f1, #f2f3f1);
                "
              >
                <span style="width: 66px; color: var(--ef-6b726f, #6b726f)">482,110</span
                ><span style="flex: 1 1 auto">TX-90411</span><span>12,400</span>
              </div>
              <div
                style="
                  display: flex;
                  padding: 7px 10px;
                  border-bottom: 1px solid var(--ef-f2f3f1, #f2f3f1);
                "
              >
                <span style="width: 66px; color: var(--ef-6b726f, #6b726f)">482,111</span
                ><span style="flex: 1 1 auto">TX-90412</span><span>60,671</span>
              </div>
              <div
                style="
                  display: flex;
                  padding: 7px 10px;
                  border-bottom: 1px solid var(--ef-f2f3f1, #f2f3f1);
                  background: var(--ef-f2fbf6, #f2fbf6);
                "
              >
                <span style="width: 66px; color: var(--ef-6b726f, #6b726f)">482,112</span
                ><span style="flex: 1 1 auto">TX-90413</span
                ><span>108,942</span>
              </div>
              <div style="display: flex; padding: 7px 10px">
                <span style="width: 66px; color: var(--ef-6b726f, #6b726f)">482,113</span
                ><span style="flex: 1 1 auto">TX-90414</span
                ><span>157,213</span>
              </div>
            </div>
            <div
              style="
                width: 8px;
                border-radius: 4px;
                background: var(--ef-e6e7e4, #e6e7e4);
                position: relative;
              "
              aria-hidden="true"
            >
              <span
                class="a-thumb"
                style="
                  position: absolute;
                  left: 0;
                  right: 0;
                  top: 46%;
                  height: 14px;
                  border-radius: 4px;
                  background: var(--ef-16c47f, #16c47f);
                "
              ></span>
            </div>
          </div>
          <div
            style="
              padding: 20px 22px 22px;
              display: flex;
              flex-direction: column;
              gap: 8px;
              flex: 1 1 auto;
            "
          >
            <div
              style="
                display: flex;
                justify-content: space-between;
                align-items: center;
              "
            >
              <h3
                style="
                  margin: 0;
                  font-size: 18px;
                  line-height: 26px;
                  font-weight: 500;
                "
              >
                Large datasets
              </h3>
              <span class="feature-tier-badge">Free</span>
            </div>
            <p
              style="
                margin: 0;
                font-size: 14px;
                line-height: 22px;
                color: var(--ef-565e5b, #565e5b);
              "
            >
              Rows and columns are virtualized to keep large datasets
              responsive.
            </p>
            <a
              href="#scale"
              style="
                margin-top: auto;
                padding-top: 10px;
                font-size: 14px;
                font-weight: 500;
              "
              >Explore virtualization →</a
            >
          </div>
        </article>
      </div>
    </div>
  </section>
</template>

<style scoped>
.feature-tier-legend .feature-tier-badge {
  width: 40px;
  justify-content: center;
  flex: 0 0 40px;
}
.feature-tier-legend > a {
  padding-left: 50px;
}
.feature-tier-badge--pro {
  background: var(--xl-accent-strong, #12b76a) !important;
  color: #fff !important;
  font-weight: 600 !important;
}
.feature-tier-badge {
  display: inline-flex;
  align-items: center;
  border-radius: 6px;
  padding: 2px 6px;
  background: var(--vp-c-default-soft);
  color: var(--vp-c-text-2);
  font: 500 11px/1.4 var(--vp-font-family-base);
  white-space: nowrap;
}

:global(html.dark #excel-features) {
  --ef-section: var(--xl-bg);
  --ef-ffffff: #151918;
  --ef-e6e7e4: #303936;
  --ef-0b6b3d: #80dca8;
  --ef-565e5b: #b2bbb6;
  --ef-eaf7ef: #18382a;
  --ef-eeefec: #272c2a;
  --ef-6b726f: #9aa3a0;
  --ef-f7f8f6: #111514;
  --ef-e1e3df: #303936;
  --ef-f2fbf6: #1a3629;
  --ef-101312: #edefee;
  --ef-0b7a46: #3ed18c;
  --ef-d5d8d3: #3b4540;
  --ef-f4f5f3: #202622;
  --ef-f2f3f1: #303936;
  --ef-0f8f59: #3ed18c;
  --ef-3f6b52: #a2d4b8;
  --ef-8a4b00: #f3c27b;
  --ef-fdf0dc: #3c2d19;
  --ef-7cc9a0: #3f9669;
  --ef-e3f6ec: #214334;
  --ef-16c47f: #16c47f;
  --ef-fcebe7: #4a2725;
  --ef-075c34: #81e0aa;
  --ef-a9d9bf: #367c56;
  --ef-fdf6ea: #33291c;
  --ef-f1ddba: #6b5334;
  --ef-c9edd8: #285e42;
  --ef-a8331f: #f29a88;
  --ef-eef8f2: #1b3729;
  --ef-ddf3e6: #224332;
  --ef-3c3c43: #cbd2ce;
  --ef-f2c2b8: #805049;
  --ef-f6cfc5: #693b35;
}
#excel-features {
  color: var(--ef-101312, #101312);
}
#excel-features h2,
#excel-features h3 {
  color: var(--ef-101312, #101312);
}
#excel-features a {
  color: var(--ef-0b7a46, #0b7a46);
}
#excel-features a:hover {
  color: var(--ef-075c34, #075c34);
}
.mono {
  font-family: 'JetBrains Mono', ui-monospace, monospace;
}
a {
  color: var(--ef-0b7a46, #0b7a46);
  text-decoration: none;
}
a:hover {
  color: var(--ef-075c34, #075c34);
}
@keyframes blink {
  50% {
    opacity: 0;
  }
}
@keyframes drop {
  0%,
  12% {
    opacity: 0;
    transform: translateY(-4px);
  }
  24%,
  100% {
    opacity: 1;
    transform: none;
  }
}
@keyframes glow {
  0%,
  100% {
    box-shadow: 0 0 0 0 rgba(229, 165, 75, 0);
  }
  50% {
    box-shadow: 0 0 0 3px rgba(229, 165, 75, 0.4);
  }
}
@keyframes flow {
  to {
    background-position: 12px 0;
  }
}
@keyframes nudge {
  0%,
  60%,
  100% {
    transform: none;
  }
  75% {
    transform: translate(3px, 3px);
  }
}
@keyframes flash {
  50% {
    background: var(--ef-f6cfc5, #f6cfc5);
  }
}
@keyframes thumb {
  0%,
  100% {
    top: 8%;
  }
  50% {
    top: 78%;
  }
}
.a-blink {
  animation: blink 1s steps(1) infinite;
}
.a-drop {
  animation: drop 4s ease-out infinite;
}
.a-glow {
  animation: glow 2.4s ease-in-out infinite;
}
.a-flow {
  animation: flow 0.8s linear infinite;
}
.a-nudge {
  animation: nudge 2.4s ease-in-out infinite;
}
.a-flash {
  animation: flash 2.4s ease-in-out infinite;
}
.a-thumb {
  animation: thumb 6s ease-in-out infinite;
}
@media (max-width: 900px) {
  .three {
    grid-template-columns: minmax(0, 1fr) !important;
  }
}
@media (max-width: 600px) {
  #excel-features > div {
    padding: 64px 16px !important;
  }
}
@media (prefers-reduced-motion: reduce) {
  .a-blink,
  .a-drop,
  .a-glow,
  .a-flow,
  .a-nudge,
  .a-flash,
  .a-thumb {
    animation: none !important;
  }
}
</style>
