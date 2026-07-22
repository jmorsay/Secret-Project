(function(){
  "use strict";

  /* ================= storage helpers ================= */
  function load(key, fallback){
    try { var v = localStorage.getItem(key); return v === null ? fallback : JSON.parse(v); }
    catch(e){ return fallback; }
  }
  function save(key, val){
    try { localStorage.setItem(key, JSON.stringify(val)); } catch(e){}
  }

  function currentFile(){
    var p = location.pathname.split("/").pop();
    return p || "index.html";
  }
  function go(href){ location.href = href; }

  function esc(s){
    return String(s).replace(/[&<>"']/g, function(c){
      return {"&":"&amp;","<":"&lt;",">":"&gt;","\"":"&quot;","'":"&#39;"}[c];
    });
  }

  /* ================= toast ================= */
  function toast(msg){
    var t = document.getElementById("bj-toast");
    if (!t){
      t = document.createElement("div");
      t.id = "bj-toast";
      t.style.cssText = "position:fixed;left:50%;bottom:84px;transform:translateX(-50%) translateY(8px);background:#0F1828;color:#fff;font:600 13px -apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;padding:10px 18px;border-radius:22px;box-shadow:0 6px 20px rgba(10,30,60,.3);z-index:100000;opacity:0;transition:opacity .18s,transform .18s;pointer-events:none";
      document.body.appendChild(t);
    }
    t.textContent = msg;
    requestAnimationFrame(function(){
      t.style.opacity = "1"; t.style.transform = "translateX(-50%) translateY(0)";
    });
    clearTimeout(t._h);
    t._h = setTimeout(function(){
      t.style.opacity = "0"; t.style.transform = "translateX(-50%) translateY(8px)";
    }, 1800);
  }

  /* ================= session ================= */
  function session(){ return load("bj_session", null); }
  function initials(name){
    var parts = String(name || "").trim().split(/\s+/).filter(Boolean);
    if (!parts.length) return "JO";
    return (parts[0][0] + (parts[1] ? parts[1][0] : "")).toUpperCase();
  }
  function applySession(){
    var s = session();
    if (!s) return;
    document.querySelectorAll(".nav-avatar").forEach(function(el){
      el.textContent = initials(s.name);
      el.title = s.name + " — view profile";
    });
    // feed composer avatar
    document.querySelectorAll(".start-av").forEach(function(el){ el.textContent = initials(s.name); });
  }

  /* ================= sign-in page ================= */
  function enhanceSignin(){
    var email = document.getElementById("em");
    var form = document.querySelector(".form-wrap");
    if (!form) return;

    function doSignin(name, mail){
      save("bj_session", { name: name, email: mail, at: Date.now() });
      toast("Signed in");
      setTimeout(function(){ go("feed.html"); }, 350);
    }

    // main sign-in button
    document.querySelectorAll(".btn-signin").forEach(function(b){
      b.removeAttribute("data-nav");
      b.addEventListener("click", function(e){
        e.preventDefault(); e.stopPropagation();
        var mail = email && email.value.trim() ? email.value.trim() : "you@example.com";
        var name = mail.split("@")[0].replace(/[._-]+/g, " ").replace(/\b\w/g, function(c){ return c.toUpperCase(); });
        doSignin(name || "Beluga Member", mail);
      }, true);
    });

    // social + passkey buttons
    document.querySelectorAll(".social-btn").forEach(function(b){
      b.removeAttribute("data-nav");
      var label = b.textContent.trim();
      b.addEventListener("click", function(e){
        e.preventDefault(); e.stopPropagation();
        var provider = /passkey/i.test(label) ? "passkey" :
                       /google/i.test(label) ? "Google" :
                       /apple/i.test(label) ? "Apple" :
                       /microsoft/i.test(label) ? "Microsoft" : "SSO";
        doSignin("Jacob Orsay", "jacob@" + (provider === "passkey" ? "belugajobs.com" : provider.toLowerCase() + ".com"));
      }, true);
    });
  }

  /* ================= feed: composer + likes ================= */
  function enhanceFeed(){
    var starter = document.querySelector(".start-post");
    if (starter){
      var input = starter.querySelector(".start-input");
      var composing = false;
      starter.style.cursor = "pointer";
      starter.addEventListener("click", function(){
        if (composing) return;
        composing = true;
        var s = session();
        var box = document.createElement("div");
        box.style.cssText = "flex:1";
        box.innerHTML =
          '<textarea id="bj-compose" placeholder="Share an update or a job…" style="width:100%;min-height:74px;border:1px solid #d0d0d0;border-radius:10px;padding:10px 12px;font:14px -apple-system,BlinkMacSystemFont,\'Segoe UI\',sans-serif;resize:vertical;outline:none"></textarea>' +
          '<div style="display:flex;justify-content:flex-end;gap:8px;margin-top:8px">' +
            '<button id="bj-compose-cancel" style="background:#fff;border:1px solid #d0d0d0;color:#444;border-radius:18px;padding:6px 14px;font-size:13px;cursor:pointer">Cancel</button>' +
            '<button id="bj-compose-post" style="background:#0A66C2;color:#fff;border:none;border-radius:18px;padding:6px 18px;font-size:13px;font-weight:600;cursor:pointer">Post</button>' +
          '</div>';
        input.replaceWith(box);
        var ta = box.querySelector("#bj-compose");
        ta.focus();
        box.querySelector("#bj-compose-cancel").addEventListener("click", function(e){
          e.stopPropagation();
          box.replaceWith(input); composing = false;
        });
        box.querySelector("#bj-compose-post").addEventListener("click", function(e){
          e.stopPropagation();
          var text = ta.value.trim();
          if (!text){ ta.focus(); return; }
          var posts = load("bj_posts", []);
          posts.unshift({ text: text, at: Date.now(), by: (s && s.name) || "Jacob Orsay" });
          save("bj_posts", posts);
          box.replaceWith(input); composing = false;
          renderUserPosts();
          toast("Posted");
        });
      });
    }

    function timeAgo(ts){
      var m = Math.max(1, Math.round((Date.now() - ts) / 60000));
      if (m < 60) return m + "m";
      var h = Math.round(m / 60);
      if (h < 24) return h + "h";
      return Math.round(h / 24) + "d";
    }

    function renderUserPosts(){
      document.querySelectorAll(".bj-user-post").forEach(function(el){ el.remove(); });
      var posts = load("bj_posts", []);
      if (!posts.length || !starter) return;
      var s = session();
      var ini = initials((s && s.name) || "Jacob Orsay");
      var name = (s && s.name) || "Jacob Orsay";
      posts.slice().reverse().forEach(function(p, revIdx){
        var idx = posts.length - 1 - revIdx;
        var card = document.createElement("div");
        card.className = "card post-card bj-user-post";
        card.innerHTML =
          '<div class="post-head">' +
            '<div class="pav" style="background:#C0DD97;color:#27500A">' + esc(ini) + '</div>' +
            '<div style="flex:1">' +
              '<div class="ph-name">' + esc(p.by) + ' <div class="vid"><i class="ti ti-check" aria-hidden="true"></i></div></div>' +
              '<div class="ph-head">Your post</div>' +
              '<div class="ph-time">' + timeAgo(p.at) + ' · <i class="ti ti-world" aria-hidden="true"></i></div>' +
            '</div>' +
            '<i class="ti ti-trash bj-del" data-idx="' + idx + '" title="Delete post" style="color:#999;cursor:pointer"></i>' +
          '</div>' +
          '<div class="post-text">' + esc(p.text) + '</div>' +
          '<div class="post-engage"><span class="likes"><span class="like-ico"><i class="ti ti-thumb-up" aria-hidden="true"></i></span> 0</span><span>0 comments</span></div>';
        starter.after(card);
        card.querySelector(".bj-del").addEventListener("click", function(){
          var ps = load("bj_posts", []);
          ps.splice(parseInt(this.dataset.idx, 10), 1);
          save("bj_posts", ps);
          renderUserPosts();
          toast("Post deleted");
        });
      });
    }
    renderUserPosts();

    // like buttons on seeded posts
    var liked = load("bj_likes_" + currentFile(), {});
    document.querySelectorAll(".post-card, .card").forEach(function(card, ci){
      var act = card.querySelector(".post-actions");
      if (!act) return;
      var likeBtn = act.querySelector(".pact");
      if (!likeBtn || !/like/i.test(likeBtn.textContent)) return;
      var engage = card.querySelector(".post-engage .likes");
      function count(){
        var m = engage ? engage.textContent.replace(/[^\d]/g, "") : "0";
        return parseInt(m || "0", 10);
      }
      function paint(on){
        likeBtn.style.color = on ? "#0A66C2" : "";
        likeBtn.style.fontWeight = on ? "700" : "";
      }
      var key = "p" + ci;
      if (liked[key]) paint(true);
      likeBtn.style.cursor = "pointer";
      likeBtn.addEventListener("click", function(){
        var on = !liked[key];
        liked[key] = on;
        if (!on) delete liked[key];
        save("bj_likes_" + currentFile(), liked);
        if (engage){
          var n = count() + (on ? 1 : -1);
          engage.innerHTML = '<span class="like-ico"><i class="ti ti-thumb-up" aria-hidden="true"></i></span> ' + n.toLocaleString();
        }
        paint(on);
      });
    });
  }

  /* ================= jobs: live filter + saved ================= */
  function enhanceJobs(){
    var inputs = Array.prototype.slice.call(document.querySelectorAll(".hero .search-field input"));
    var jobs = Array.prototype.slice.call(document.querySelectorAll(".job"));
    if (!jobs.length) return;
    var countEl = document.querySelector(".results-count");

    function applyFilter(){
      var q = inputs.map(function(i){ return i.value.trim().toLowerCase(); }).join(" ").trim();
      var terms = q.split(/\s+/).filter(Boolean)
        // location default "united states" shouldn't hide everything
        .filter(function(t){ return ["united","states","us"].indexOf(t) === -1; });
      var visible = 0;
      jobs.forEach(function(card){
        var text = card.textContent.toLowerCase();
        var show = terms.every(function(t){ return text.indexOf(t) !== -1; });
        card.style.display = show ? "" : "none";
        if (show) visible++;
      });
      if (countEl) countEl.innerHTML = "<b>" + visible + "</b> of " + jobs.length + " jobs shown";
    }
    inputs.forEach(function(i){ i.addEventListener("input", applyFilter); });

    var btn = document.querySelector(".btn-search");
    if (btn) btn.addEventListener("click", function(e){ e.preventDefault(); applyFilter(); toast("Search updated"); });

    // saved jobs (persist by title)
    var savedJobs = load("bj_saved_jobs", {});
    jobs.forEach(function(card){
      var titleEl = card.querySelector(".j-title");
      var saveBtn = card.querySelector(".j-save");
      if (!titleEl || !saveBtn) return;
      var title = titleEl.textContent.trim();
      var ico = saveBtn.querySelector("i");
      function paint(on){
        ico.className = on ? "ti ti-bookmark-filled" : "ti ti-bookmark";
        saveBtn.style.borderColor = on ? "#0A66C2" : "";
        saveBtn.style.color = on ? "#0A66C2" : "";
      }
      if (savedJobs[title]) paint(true);
      saveBtn.addEventListener("click", function(e){
        e.stopPropagation();
        var on = !savedJobs[title];
        if (on) savedJobs[title] = true; else delete savedJobs[title];
        save("bj_saved_jobs", savedJobs);
        paint(on);
        toast(on ? "Job saved" : "Removed from saved");
      });
    });
  }

  /* ================= job detail: apply + save ================= */
  function enhanceJobDetail(){
    var titleEl = document.querySelector(".jh-title");
    if (!titleEl) return;
    var title = titleEl.textContent.trim();

    var applied = load("bj_applied", {});
    var applyBtn = null;
    document.querySelectorAll(".bprimary").forEach(function(b){
      if (/easy apply/i.test(b.textContent)) applyBtn = b;
    });
    if (applyBtn){
      function paintApplied(){
        applyBtn.innerHTML = '<i class="ti ti-circle-check"></i> Applied';
        applyBtn.style.background = "#1E9E54";
        applyBtn.disabled = true;
        applyBtn.style.cursor = "default";
      }
      if (applied[title]) paintApplied();
      applyBtn.addEventListener("click", function(){
        if (applied[title]) return;
        applied[title] = Date.now();
        save("bj_applied", applied);
        paintApplied();
        toast("Application submitted — your verified profile was shared");
      });
    }

    var savedJobs = load("bj_saved_jobs", {});
    document.querySelectorAll(".bicon").forEach(function(b){
      var ico = b.querySelector("i");
      if (!ico || ico.className.indexOf("bookmark") === -1) return;
      function paint(on){
        ico.className = on ? "ti ti-bookmark-filled" : "ti ti-bookmark";
        b.style.borderColor = on ? "#0A66C2" : "";
        b.style.color = on ? "#0A66C2" : "";
      }
      if (savedJobs[title]) paint(true);
      b.addEventListener("click", function(){
        var on = !savedJobs[title];
        if (on) savedJobs[title] = true; else delete savedJobs[title];
        save("bj_saved_jobs", savedJobs);
        paint(on);
        toast(on ? "Job saved" : "Removed from saved");
      });
    });
  }

  /* ================= settings: persist flags + toggles ================= */
  function enhanceSettings(){
    var list = document.getElementById("flag-list");
    if (!list) return;

    var switches = Array.prototype.slice.call(document.querySelectorAll(".switch"));

    function snapshot(){
      var rows = Array.prototype.slice.call(list.querySelectorAll(".frow"));
      return {
        order: rows.map(function(r){ return r.dataset.id; }),
        hidden: rows.reduce(function(acc, r){ acc[r.dataset.id] = (r.dataset.hidden === "true"); return acc; }, {}),
        switches: switches.map(function(s){ return s.classList.contains("on"); })
      };
    }
    function persist(){ save("bj_settings", snapshot()); }

    function restore(){
      var st = load("bj_settings", null);
      if (!st) return;
      // order
      if (st.order && st.order.length){
        st.order.forEach(function(id){
          var row = list.querySelector('.frow[data-id="' + id + '"]');
          if (row) list.appendChild(row);
        });
      }
      // hidden state
      Object.keys(st.hidden || {}).forEach(function(id){
        var row = list.querySelector('.frow[data-id="' + id + '"]');
        if (!row) return;
        var wantHidden = !!st.hidden[id];
        var isHidden = row.dataset.hidden === "true";
        if (wantHidden !== isHidden){
          var eye = row.querySelector('.iconbtn i.ti-eye, .iconbtn i.ti-eye-off');
          var btn = eye && eye.closest("button");
          if (btn && typeof window.toggleHide === "function") window.toggleHide(btn);
        }
      });
      // switches
      (st.switches || []).forEach(function(on, i){
        var sw = switches[i];
        if (!sw) return;
        var isOn = sw.classList.contains("on");
        if (on !== isOn){
          if (sw.id === "eu-switch" && typeof window.toggleEU === "function") window.toggleEU(sw);
          else sw.classList.toggle("on", on);
        }
      });
      if (typeof window.renderPreview === "function") window.renderPreview();
    }

    restore();

    // save after any interaction the page's own JS handles
    document.addEventListener("click", function(e){
      if (e.target.closest("#flag-list") || e.target.closest(".switch") || e.target.closest(".eu-banner")){
        setTimeout(persist, 60);
      }
    });
    list.addEventListener("dragend", function(){ setTimeout(persist, 60); });

    // reset link in filter head, if present, clears saved state
    document.querySelectorAll(".filter-head a, .card-head a").forEach(function(a){
      if (/reset/i.test(a.textContent)){
        a.addEventListener("click", function(){
          localStorage.removeItem("bj_settings");
          toast("Settings reset — reloading");
          setTimeout(function(){ location.reload(); }, 500);
        });
      }
    });
  }

  /* ================= shared chrome nav ================= */
  function wireChrome(){
    document.querySelectorAll("[data-nav]").forEach(function(el){
      el.style.cursor = "pointer";
      el.addEventListener("click", function(e){
        e.preventDefault();
        go(el.getAttribute("data-nav"));
      });
    });

    document.querySelectorAll(".nav-logo").forEach(function(el){
      el.style.cursor = "pointer";
      el.addEventListener("click", function(){ go("feed.html"); });
    });

    document.querySelectorAll(".ntab").forEach(function(t){
      var label = (t.textContent || "").trim().toLowerCase();
      t.style.cursor = "pointer";
      var dest = null;
      if (label.indexOf("home") === 0) dest = "feed.html";
      else if (label.indexOf("jobs") === 0) dest = "jobs.html";
      else if (label.indexOf("network") === 0) dest = "feed.html";
      if (dest) t.addEventListener("click", function(){ go(dest); });
    });

    document.querySelectorAll(".nav-avatar").forEach(function(el){
      el.style.cursor = "pointer";
      el.addEventListener("click", function(){ go("profile.html"); });
    });

    document.querySelectorAll(".side-item").forEach(function(el){
      var label = (el.textContent || "").trim().toLowerCase();
      if (label.indexOf("dashboard") === 0) el.addEventListener("click", function(){ go("recruiter.html"); });
      else if (label.indexOf("settings") === 0) el.addEventListener("click", function(){ go("settings.html"); });
      else if (label.indexOf("jobs") === 0) el.addEventListener("click", function(){ go("jobs.html"); });
    });

    document.querySelectorAll(".job, .job-row").forEach(function(el){
      el.style.cursor = "pointer";
      el.addEventListener("click", function(ev){
        if (ev.target.closest("button")) return;
        go("job-detail.html");
      });
    });
  }

  /* ================= screens launcher ================= */
  var GROUPS = [
    { name: "Public", items: [
      ["index.html", "Landing page", "ti-home"],
      ["signin.html", "Sign in", "ti-login"]
    ]},
    { name: "Job seeker", items: [
      ["feed.html", "Home feed", "ti-news"],
      ["feed-citizenship.html", "Feed · Citizenship view", "ti-shield-lock"],
      ["jobs.html", "Job search", "ti-briefcase"],
      ["job-detail.html", "Job detail", "ti-file-description"],
      ["settings.html", "Settings · Work status", "ti-settings"],
      ["profile.html", "My profile", "ti-user"]
    ]},
    { name: "Other profiles", items: [
      ["profile-other.html", "Profile · Normal view", "ti-user-circle"],
      ["profile-other-cv.html", "Profile · Citizenship view", "ti-shield-lock"],
      ["profile-travis.html", "Profile · Self-attested (CV)", "ti-user-circle"],
      ["profile-american.html", "Profile · Self-attested", "ti-user-circle"],
      ["profile-unverified.html", "Profile · Unverified", "ti-user-x"],
      ["profile-banned.html", "Profile · Banned", "ti-ban"],
      ["profile-recruiter-flag.html", "Profile · Recruiter (flagged)", "ti-alert-triangle"]
    ]},
    { name: "Companies", items: [
      ["company-amazon.html", "Company · Amazon (verified)", "ti-building"],
      ["company-amaz0ne.html", "Company · Amaz0ne (scam)", "ti-building-store"]
    ]},
    { name: "Recruiter", items: [
      ["recruiter.html", "Recruiter dashboard", "ti-layout-dashboard"]
    ]},
    { name: "Reference", items: [
      ["markers.html", "Marker system", "ti-flag"]
    ]}
  ];

  function buildLauncher(){
    var cur = currentFile();
    var css = document.createElement("style");
    css.textContent = [
      "#bj-switch{position:fixed;right:18px;bottom:18px;z-index:99999;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif}",
      "#bj-switch-btn{display:flex;align-items:center;gap:7px;background:#0A66C2;color:#fff;border:none;border-radius:24px;padding:10px 16px;font-size:13px;font-weight:600;cursor:pointer;box-shadow:0 4px 16px rgba(10,40,80,.28)}",
      "#bj-switch-btn:hover{background:#0856A6}",
      "#bj-switch-btn i{font-size:16px}",
      "#bj-panel{position:fixed;right:18px;bottom:64px;width:300px;max-height:72vh;overflow-y:auto;background:#fff;border:1px solid #e0e0e0;border-radius:14px;box-shadow:0 12px 40px rgba(10,30,60,.22);padding:8px 0;display:none;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif}",
      "#bj-panel.open{display:block}",
      "#bj-panel .bj-head{padding:10px 16px 8px;font-size:13px;font-weight:700;color:#0F1828;display:flex;align-items:center;justify-content:space-between}",
      "#bj-panel .bj-head .bj-x{cursor:pointer;color:#999;font-size:16px}",
      "#bj-panel .bj-grp{font-size:10px;font-weight:700;letter-spacing:.07em;text-transform:uppercase;color:#9AA8B5;padding:10px 16px 4px}",
      "#bj-panel a{display:flex;align-items:center;gap:10px;padding:8px 16px;font-size:13px;color:#333;text-decoration:none;cursor:pointer}",
      "#bj-panel a:hover{background:#F4F8FC}",
      "#bj-panel a i{font-size:16px;color:#0A66C2;width:18px;text-align:center}",
      "#bj-panel a.cur{background:#EAF1F8;color:#0A66C2;font-weight:600}",
      "#bj-panel .bj-foot{border-top:1px solid #f0f0f0;margin-top:6px;padding:8px 16px;display:flex;justify-content:space-between;align-items:center;font-size:12px;color:#666}",
      "#bj-panel .bj-foot button{background:#fff;border:1px solid #d0d0d0;color:#444;border-radius:14px;padding:4px 12px;font-size:11.5px;cursor:pointer}",
      "#bj-backdrop{position:fixed;inset:0;z-index:99998;background:transparent;display:none}",
      "#bj-backdrop.open{display:block}",
      "@media print{#bj-switch,#bj-panel,#bj-backdrop{display:none!important}}"
    ].join("");
    document.head.appendChild(css);

    var back = document.createElement("div");
    back.id = "bj-backdrop";
    document.body.appendChild(back);

    var s = session();
    var wrap = document.createElement("div");
    wrap.id = "bj-switch";
    var html = '<button id="bj-switch-btn" aria-label="Switch screen"><i class="ti ti-apps"></i> Screens</button>';
    html += '<div id="bj-panel" role="menu"><div class="bj-head">All screens <span class="bj-x" id="bj-x">&times;</span></div>';
    GROUPS.forEach(function(g){
      html += '<div class="bj-grp">' + g.name + '</div>';
      g.items.forEach(function(it){
        var isCur = (it[0] === cur);
        html += '<a href="' + it[0] + '" class="' + (isCur ? "cur" : "") + '"><i class="ti ' + it[2] + '"></i>' + it[1] + (isCur ? ' &middot; here' : '') + '</a>';
      });
    });
    html += '<div class="bj-foot"><span>' + (s ? esc("Signed in: " + s.name) : "Not signed in") + '</span>';
    html += s
      ? '<button id="bj-signout">Sign out</button>'
      : '<button id="bj-signout" data-to="signin.html">Sign in</button>';
    html += '</div></div>';
    wrap.innerHTML = html;
    document.body.appendChild(wrap);

    var panel = document.getElementById("bj-panel");
    function toggle(open){
      var willOpen = (open === undefined) ? !panel.classList.contains("open") : open;
      panel.classList.toggle("open", willOpen);
      back.classList.toggle("open", willOpen);
    }
    document.getElementById("bj-switch-btn").addEventListener("click", function(){ toggle(); });
    document.getElementById("bj-x").addEventListener("click", function(){ toggle(false); });
    back.addEventListener("click", function(){ toggle(false); });
    document.addEventListener("keydown", function(e){ if (e.key === "Escape") toggle(false); });

    var so = document.getElementById("bj-signout");
    if (so) so.addEventListener("click", function(){
      var to = so.getAttribute("data-to");
      if (to){ go(to); return; }
      localStorage.removeItem("bj_session");
      toast("Signed out");
      setTimeout(function(){ go("index.html"); }, 400);
    });
  }

  /* ================= boot ================= */
  function init(){
    wireChrome();
    buildLauncher();
    applySession();

    var f = currentFile();
    if (f === "signin.html") enhanceSignin();
    if (f === "feed.html" || f === "feed-citizenship.html") enhanceFeed();
    if (f === "jobs.html") enhanceJobs();
    if (f === "job-detail.html") enhanceJobDetail();
    if (f === "settings.html") enhanceSettings();
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
