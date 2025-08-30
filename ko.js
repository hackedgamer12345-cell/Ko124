const express = require("express");
const fetch = require("node-fetch");
const cheerio = require("cheerio");

const app = express();
app.use(express.urlencoded({ extended: true }));

// Function to simplify HTML into PS3-friendly format
function simplifyHTML(html) {
  const $ = cheerio.load(html);

  // Remove modern/unsupported tags
  $("script, style, iframe, video, audio, source, noscript, svg, canvas, link").remove();

  // Replace <div>, <section>, <article>, <span> with <p>
  $("div, section, article, span, header, footer, nav, main").each(function () {
    $(this).replaceWith(`<p>${$(this).html() || ""}</p>`);
  });

  // Force inline images only
  $("img").each(function () {
    let src = $(this).attr("src");
    if (src && !src.startsWith("http")) {
      src = "http://" + src; // fallback
    }
    $(this).replaceWith(`<br><img src="${src || ""}" width="200"><br>`);
  });

  // Remove all CSS classes & inline styles
  $("[class]").removeAttr("class");
  $("[style]").removeAttr("style");

  // Simplify links
  $("a").each(function () {
    const href = $(this).attr("href");
    $(this).replaceWith(`<a href="${href || "#"}">${$(this).text()}</a>`);
  });

  // Output plain old-school HTML 4.01
  return `
  <!DOCTYPE HTML PUBLIC "-//W3C//DTD HTML 4.01 Transitional//EN">
  <html>
    <head>
      <title>Proxy Browser (PS3 Mode)</title>
    </head>
    <body bgcolor="#000000" text="#FFFFFF" link="#00FF00" vlink="#FF00FF" alink="#FFFF00">
      <center>
        <form method="POST">
          <input type="text" name="url" size="40">
          <input type="submit" value="Go">
        </form>
      </center>
      <hr>
      ${$("body").html()}
    </body>
  </html>`;
}

app.get("/", (req, res) => {
  res.send(`
    <!DOCTYPE HTML PUBLIC "-//W3C//DTD HTML 4.01 Transitional//EN">
    <html>
      <head><title>Proxy Browser (PS3)</title></head>
      <body bgcolor="#000000" text="#FFFFFF">
        <center>
          <form method="POST">
            <input type="text" name="url" size="40" placeholder="Enter URL">
            <input type="submit" value="Go">
          </form>
        </center>
      </body>
    </html>
  `);
});

app.post("/", async (req, res) => {
  let url = req.body.url;
  if (!url.startsWith("http")) {
    url = "http://" + url;
  }

  try {
    const response = await fetch(url);
    const body = await response.text();
    const simplified = simplifyHTML(body);
    res.send(simplified);
  } catch (err) {
    res.send(`<b>Error:</b> ${err.message}`);
  }
});

app.listen(5000, () => {
  console.log("✅ PS3-Friendly Proxy Browser running at http://localhost:5000");
});
