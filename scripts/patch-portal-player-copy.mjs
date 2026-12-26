import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const path = join(root, "components/portal/pages.generated.json");
const data = JSON.parse(readFileSync(path, "utf8"));

const homeChapterAr = {
  "01 / THE WORLD": "٠١ / العالم",
  "02 / DISCOVERY": "٠٢ / الاكتشاف",
  "03 / PATH": "٠٣ / المسار",
  "04 / THE COLLECTION": "٠٤ / المجموعة",
  "06 / MEMORY": "٠٦ / الذاكرة",
  "07 / PLAY": "٠٧ / اللعب",
  "08 / MARKET": "٠٨ / السوق",
  "09 / WALLET": "٠٩ / المحفظة",
  "10 / SEASON ONE": "١٠ / الموسم الأول",
  "11 / ROADMAP": "١١ / الخريطة",
  "12 / ENTER": "١٢ / ادخل",
};

function replaceAll(html, pairs) {
  let out = html;
  for (const [from, to] of pairs) {
    out = out.split(from).join(to);
  }
  return out;
}

function stripSkillCodes(html) {
  return html
    .replace(/<code dir="ltr">[^<]+<\/code>/g, "")
    .replace(/<td dir="ltr">[a-z0-9_]+<\/td>/g, "")
    .replace(/<p dir="ltr">[a-z0-9_]+ → [a-z0-9_]+<\/p>/g, "");
}

function stripSkillAliases(html) {
  return html.replace(/<details class="skill-aliases">[\s\S]*?<\/details>/g, "");
}

function stripAuditTables(html) {
  let out = html;
  while (/<details[\s\S]*?<\/details>/.test(out)) {
    out = out.replace(/<details[\s\S]*?<\/details>/, "");
  }
  return out;
}

function patchIcons(locale, html) {
  let out = html
    .replace(/ audit-page/g, "")
    .replace(/class="reference-note"[^>]*>[\s\S]*?<\/p>/g, "");

  out = stripSkillCodes(stripSkillAliases(stripAuditTables(out)));

  if (locale === "en") {
    out = replaceAll(out, [
      [
        '<p class="eyebrow">DESIGN REFERENCE · WORKING COPY</p><h1>One icon, inside and out.</h1><p>A map of the app’s symbols and where they explain the same thing on the site. Audited from the working source, not every screen in the public build.</p>',
        '<p class="eyebrow">GUIDE / SKILLS &amp; ICONS</p><h1>Icons for combat and the journey</h1><p>See what the in-game icons mean and how they show up across the site.</p>',
      ],
      ['<a href="#skill-lab">Skill icon lab</a>', '<a href="#skill-lab">Skill library</a>'],
      [
        "<h2>16 sigils from the app</h2><p>Navigation should stay legible at small sizes. These are the same vector outlines as the working app, not approximations.</p>",
        "<h2>App navigation icons</h2><p>These icons mark tabs and major areas in the web app.</p>",
      ],
      [
        '<p class="chapter-label">COMBAT / ORIGINAL CARD MOTIFS</p><h2>Skill icon library</h2><p>55 original symbols cover 64 IDs in the app’s registry: nine aliases share their canonical icon. Badge shapes identify visual families, not when or how a skill activates.</p>',
        '<p class="chapter-label">COMBAT / SKILLS</p><h2>Skill icon library</h2><p>Each skill has its own symbol. Badge shapes show the skill family, not when or how it activates in a fight.</p>',
      ],
      ['<span>Find a skill</span><input type="search" id="skill-query" placeholder="Name or ID"', '<span>Find a skill</span><input type="search" id="skill-query" placeholder="Skill name"'],
      [
        '<h2>A visual style for each game</h2>',
        '<h2>How each game looks</h2>',
      ],
    ]);
  } else {
    out = replaceAll(out, [
      [
        '<p class="eyebrow">مرجع التصميم · نسخة العمل</p><h1>نفس الرمز جوّه وبرّه.</h1><p>دي خريطة للأيقونات اللي بنستخدمها في التطبيق، وإزاي نفس الرمز يشرح نفس الحاجة على الموقع. الجرد من ملفات نسخة العمل، مش اختبار لكل شاشات النسخة المنشورة.</p>',
        '<p class="eyebrow">دليل / المهارات والرموز</p><h1>رموز القتال والرحلة</h1><p>تعرّف على معنى أيقونات اللعب وكيف تظهر على الموقع.</p>',
      ],
      ['<a href="#skill-lab">تجربة رموز المهارات</a>', '<a href="#skill-lab">مكتبة المهارات</a>'],
      [
        "<h2>١٦ رمز من التطبيق نفسه</h2><p>رموز التنقّل تفضل خطّية وواضحة في الحجم الصغير. الرسوم هنا من نفس مسارات الأيقونات في نسخة العمل، مش إعادة رسم تقريبية.</p>",
        "<h2>أيقونات تنقّل التطبيق</h2><p>دي الأيقونات اللي بتميّز التبويبات والمناطق الرئيسية في تطبيق الويب.</p>",
      ],
      [
        "<h2>مكتبة رموز المهارات</h2><p>٥٥ رمزًا أصليًا يغطّي ٦٤ معرّفًا في سجل التطبيق: تسعة أسماء بديلة تشترك في أيقونتها الأساسية. أشكال الشارات تحدّد العائلة البصرية، لا توقيت أو طريقة تفعيل المهارة.</p>",
        "<h2>مكتبة رموز المهارات</h2><p>لكل مهارة رمزها الخاص. أشكال الشارات توضّح عائلة المهارة، لا توقيت تفعيلها في القتال.</p>",
      ],
      ['placeholder="الاسم أو المعرّف"', 'placeholder="اسم المهارة"'],
      ["<h2>هوية بصرية لكل لعبة</h2>", "<h2>شكل كل لعبة</h2>"],
    ]);
  }

  return out;
}

function patchAccessories(locale, html) {
  const previewBanner =
    locale === "en"
      ? '<p class="frame-preview-note">Preview collection — frame purchases are coming soon.</p>'
      : '<p class="frame-preview-note">مجموعة معاينة — شراء الإطارات قريبًا.</p>';

  let out = html.replace(
    /<div class="frame-balance"[\s\S]*?<\/div>/,
    previewBanner,
  );

  out = out.replace(
    /<div class="frame-actions" id="frame-actions" hidden>[\s\S]*?<\/div>/,
    "",
  );

  out = out.replace(/<p class="frame-note">[\s\S]*?<\/p>/g, "");

  if (locale === "en") {
    out = replaceAll(out, [
      ["PILOT COLLECTION / 05", "PREVIEW COLLECTION / 05"],
      ["Available in demo", "Coming soon"],
    ]);
  } else {
    out = replaceAll(out, [
      ["مجموعة التجربة / 05", "مجموعة المعاينة / 05"],
      ["متاح للتجربة", "قريبًا"],
    ]);
  }

  return out;
}

function patchGameHub(locale, html) {
  if (locale === "en") {
    return replaceAll(html, [
      [
        "The Games tab in your build shows which modes and rewards are available.",
        "Open the Games tab in the web app to see which modes and rewards are available to you.",
      ],
      [
        "The Games tab in the app is your arcade — card combat, narrative arenas, identity rituals, and the living Journey. Combat has a full guide on the web; everything else waits inside the app.",
        "The Games tab in the web app is your arcade — card combat, narrative arenas, identity rituals, and the living journey. Combat has a full guide on the web; everything else opens inside the app.",
      ],
    ]);
  }

  return replaceAll(html, [
    [
      "تبويب الألعاب في التطبيق هو ساحة الأركيد — قتال الكروت، ساحات السرد، طقوس الهوية، والرحلة الحيّة. القتال له دليل كامل على الويب؛ باقي الألعاب تفتح داخل التطبيق.",
      "تبويب الألعاب في تطبيق الويب هو ساحة الأركيد — قتال الكروت، ساحات السرد، طقوس الهوية، والرحلة الحيّة. القتال له دليل كامل على الويب؛ باقي الألعاب تفتح داخل التطبيق.",
    ],
    [
      "ده دليل للتعرّف على المسارات. توافر كل وضع أو مكافأة بيبان من تبويب الألعاب في النسخة اللي بتفتحها.",
      "ده دليل للتعرّف على المسارات. توافر كل وضع أو مكافأة بيظهر في تبويب الألعاب بعد ما تفتح تطبيق الويب.",
    ],
  ]);
}

function patchCombat(locale, html) {
  if (locale !== "ar") return html;
  return replaceAll(html, [
    ["PvE", "لاعب ضد البيئة (PvE)"],
    ["PvP", "لاعب ضد لاعب (PvP)"],
    ["HP", "نقاط الصحة (HP)"],
    ["Stamina", "القدرة البدنية"],
    [" STA", " قدرة (STA)"],
    ["STA،", "قدرة (STA)،"],
  ]);
}

function patchPathOfBecoming(locale, html) {
  if (locale === "en") {
    return html.replace(
      "Wagers, deals, and what you trade",
      "Deals, bargains, and what you trade",
    );
  }
  return html.replace(
    "الرهانات، الصفقات، وما تبادله",
    "الصفقات، المساومات، وما تبادله",
  );
}

for (const locale of ["en", "ar"]) {
  let home = data[locale].home;
  if (locale === "ar") {
    for (const [from, to] of Object.entries(homeChapterAr)) {
      home = home.replace(`>${from}<`, `>${to}<`);
    }
  }
  data[locale].home = home;
  data[locale].icons = patchIcons(locale, data[locale].icons);
  data[locale].accessories = patchAccessories(locale, data[locale].accessories);
  data[locale]["game-hub"] = patchGameHub(locale, data[locale]["game-hub"]);
  data[locale].combat = patchCombat(locale, data[locale].combat);
  data[locale]["path-of-becoming"] = patchPathOfBecoming(
    locale,
    data[locale]["path-of-becoming"],
  );
}

writeFileSync(path, `${JSON.stringify(data)}\n`);
console.log("Patched portal player copy in components/portal/pages.generated.json");