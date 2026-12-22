/* ==========================================================================
   sim-precession.js — 实时物理仿真 1：LLG 方程自旋进动、吉尔伯特阻尼与 STT 翻转
   同时驱动：
     1) index.html 首页主图紧凑型布洛赫球交互演示 (#hero-bloch-canvas)
     2) lab.html 实验 01：完整 RK4 数值求解器 + 三分量示波器 (#llg-canvas)
   ========================================================================== */
(function (global) {
  "use strict";

  var Spintronics = (global.Spintronics = global.Spintronics || {});

  /* ---------- 向量辅助函数 ---------- */
  function cross(a, b) {
    return [
      a[1] * b[2] - a[2] * b[1],
      a[2] * b[0] - a[0] * b[2],
      a[0] * b[1] - a[1] * b[0]
    ];
  }

  function normalize(v) {
    var len = Math.hypot(v[0], v[1], v[2]) || 1;
    return [v[0] / len, v[1] / len, v[2] / len];
  }

  /* 等距 3D -> 2D 投影（右手系：z 竖直向上，x 向前左，y 向右） */
  function project3D(v, cx, cy, R, yaw, pitch) {
    var cosY = Math.cos(yaw);
    var sinY = Math.sin(yaw);
    var cosP = Math.cos(pitch);
    var sinP = Math.sin(pitch);

    // 绕 z 轴旋转 yaw
    var x1 = v[0] * cosY - v[1] * sinY;
    var y1 = v[0] * sinY + v[1] * cosY;
    var z1 = v[2];

    // 绕屏幕水平轴俯仰 pitch
    var sx = y1;
    var sy = z1 * cosP - x1 * sinP;
    var depth = x1 * cosP + z1 * sinP;

    return {
      x: cx + sx * R,
      y: cy - sy * R,
      depth: depth
    };
  }

  function drawArrow(ctx, x1, y1, x2, y2, color, width, headLen) {
    var dx = x2 - x1;
    var dy = y2 - y1;
    var len = Math.hypot(dx, dy);
    if (len < 2) return;
    var ang = Math.atan2(dy, dx);
    var hl = headLen || 9;

    ctx.save();
    ctx.strokeStyle = color;
    ctx.fillStyle = color;
    ctx.lineWidth = width || 2;
    ctx.lineCap = "round";

    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2 - Math.cos(ang) * (hl * 0.6), y2 - Math.sin(ang) * (hl * 0.6));
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(x2, y2);
    ctx.lineTo(x2 - hl * Math.cos(ang - 0.38), y2 - hl * Math.sin(ang - 0.38));
    ctx.lineTo(x2 - hl * Math.cos(ang + 0.38), y2 - hl * Math.sin(ang + 0.38));
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  /* ---------- LLG + Slonczewski STT 右端项 (无量纲时间 τ = γ t) ---------- */
  function llgDerivative(m, params) {
    var H = [0, 0, params.H]; // 有效磁场沿 ±z
    var p = [0, 0, 1];        // 自旋极化参考方向沿 +z
    var alpha = params.alpha;
    var aJ = params.stt;      // 类阻尼 STT 系数（正值抗阻尼，趋向 -z 翻转）
    var inv = 1 / (1 + alpha * alpha);

    var mCrossH = cross(m, H);
    var mCrossMCrossH = cross(m, mCrossH);

    var mCrossP = cross(m, p);
    var mCrossMCrossP = cross(m, mCrossP);

    return [
      inv * (-mCrossH[0] - alpha * mCrossMCrossH[0] + aJ * (mCrossMCrossP[0] - alpha * mCrossP[0])),
      inv * (-mCrossH[1] - alpha * mCrossMCrossH[1] + aJ * (mCrossMCrossP[1] - alpha * mCrossP[1])),
      inv * (-mCrossH[2] - alpha * mCrossMCrossH[2] + aJ * (mCrossMCrossP[2] - alpha * mCrossP[2]))
    ];
  }

  /* 经典 4 阶龙格-库塔积分一步 */
  function rk4Step(m, dt, params) {
    var k1 = llgDerivative(m, params);
    var m2 = [m[0] + 0.5 * dt * k1[0], m[1] + 0.5 * dt * k1[1], m[2] + 0.5 * dt * k1[2]];
    var k2 = llgDerivative(m2, params);
    var m3 = [m[0] + 0.5 * dt * k2[0], m[1] + 0.5 * dt * k2[1], m[2] + 0.5 * dt * k2[2]];
    var k3 = llgDerivative(m3, params);
    var m4 = [m[0] + dt * k3[0], m[1] + dt * k3[1], m[2] + dt * k3[2]];
    var k4 = llgDerivative(m4, params);

    return normalize([
      m[0] + (dt / 6) * (k1[0] + 2 * k2[0] + 2 * k3[0] + k4[0]),
      m[1] + (dt / 6) * (k1[1] + 2 * k2[1] + 2 * k3[1] + k4[1]),
      m[2] + (dt / 6) * (k1[2] + 2 * k2[2] + 2 * k3[2] + k4[2])
    ]);
  }

  /* ---------- 绘制通用布洛赫球 ---------- */
  function drawBlochSphere(ctx, pal, cx, cy, R, m, trail, params, yaw, pitch) {
    ctx.save();

    // 球体轮廓圆
    ctx.beginPath();
    ctx.arc(cx, cy, R, 0, Math.PI * 2);
    ctx.strokeStyle = pal.sphereStroke;
    ctx.lineWidth = 1.2;
    ctx.stroke();

    // 赤道圆与子午线
    var steps = 64;
    ctx.beginPath();
    for (var i = 0; i <= steps; i++) {
      var phi = (i / steps) * Math.PI * 2;
      var pt = project3D([Math.cos(phi), Math.sin(phi), 0], cx, cy, R, yaw, pitch);
      if (i === 0) ctx.moveTo(pt.x, pt.y);
      else ctx.lineTo(pt.x, pt.y);
    }
    ctx.strokeStyle = pal.sphereStroke;
    ctx.setLineDash([4, 4]);
    ctx.lineWidth = 1;
    ctx.stroke();

    ctx.beginPath();
    for (var j = 0; j <= steps; j++) {
      var th = (j / steps) * Math.PI * 2;
      var pt2 = project3D([Math.cos(th), 0, Math.sin(th)], cx, cy, R, yaw, pitch);
      if (j === 0) ctx.moveTo(pt2.x, pt2.y);
      else ctx.lineTo(pt2.x, pt2.y);
    }
    ctx.stroke();
    ctx.setLineDash([]);

    // 坐标轴 x, y, z
    var axes = [
      { vec: [1.18, 0, 0], label: "x" },
      { vec: [0, 1.18, 0], label: "y" },
      { vec: [0, 0, 1.24], label: "z" }
    ];
    ctx.font = "600 12px Georgia, serif";
    ctx.fillStyle = pal.muted;
    axes.forEach(function (ax) {
      var pNeg = project3D([-ax.vec[0] * 0.85, -ax.vec[1] * 0.85, -ax.vec[2] * 0.85], cx, cy, R, yaw, pitch);
      var pPos = project3D(ax.vec, cx, cy, R, yaw, pitch);
      ctx.beginPath();
      ctx.moveTo(pNeg.x, pNeg.y);
      ctx.lineTo(pPos.x, pPos.y);
      ctx.strokeStyle = pal.axis;
      ctx.lineWidth = 1;
      ctx.stroke();
      ctx.fillText(ax.label, pPos.x + 5, pPos.y + 4);
    });

    // 有效磁场 H_eff 矢量
    var hDir = params.H >= 0 ? 0.72 : -0.72;
    if (Math.abs(params.H) > 0.05) {
      var pH = project3D([0, 0, hDir], cx, cy, R, yaw, pitch);
      drawArrow(ctx, cx, cy, pH.x, pH.y, pal.teal, 2.2, 8);
      ctx.font = "700 11px Consolas, monospace";
      ctx.fillStyle = pal.teal;
      ctx.fillText("H_eff", pH.x + 8, pH.y + (hDir > 0 ? 4 : 8));
    }

    // 运动轨迹曲线
    if (trail.length > 1) {
      for (var k = 1; k < trail.length; k++) {
        var a0 = project3D(trail[k - 1], cx, cy, R, yaw, pitch);
        var a1 = project3D(trail[k], cx, cy, R, yaw, pitch);
        var frac = k / trail.length;
        ctx.beginPath();
        ctx.moveTo(a0.x, a0.y);
        ctx.lineTo(a1.x, a1.y);
        ctx.strokeStyle = pal.spinUp;
        ctx.globalAlpha = 0.1 + frac * 0.65;
        ctx.lineWidth = 1.5;
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
    }

    // 当前磁矩矢量 m(t)
    var pM = project3D(m, cx, cy, R, yaw, pitch);
    // 投影垂线到赤道面
    var pEq = project3D([m[0], m[1], 0], cx, cy, R, yaw, pitch);
    ctx.beginPath();
    ctx.moveTo(pM.x, pM.y);
    ctx.lineTo(pEq.x, pEq.y);
    ctx.lineTo(cx, cy);
    ctx.strokeStyle = pal.spinDown;
    ctx.globalAlpha = 0.35;
    ctx.setLineDash([3, 3]);
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.globalAlpha = 1;

    drawArrow(ctx, cx, cy, pM.x, pM.y, pal.spinDown, 2.8, 10);

    // 箭头端点圆点与标签
    ctx.beginPath();
    ctx.arc(pM.x, pM.y, 4, 0, Math.PI * 2);
    ctx.fillStyle = pal.spinDown;
    ctx.fill();

    ctx.font = "700 12px Georgia, serif";
    ctx.fillStyle = pal.spinDown;
    ctx.fillText("m(t)", pM.x + 8, pM.y - 6);

    ctx.restore();
  }

  /* ========================================================================
     模块 A：首页紧凑型布洛赫球交互主图 (#hero-bloch-canvas)
     ======================================================================== */
  function initHeroBloch() {
    var canvas = document.getElementById("hero-bloch-canvas");
    if (!canvas) return;
    var ctx = canvas.getContext("2d");

    var params = { H: 1.5, alpha: 0.05, stt: 0.0 };
    var m = normalize([0.78, 0.25, 0.56]);
    var trail = [];
    var yaw = 0.62;
    var pitch = 0.34;
    var paused = false;

    var btnPulse = document.getElementById("hero-pulse-btn");
    var btnFlipH = document.getElementById("hero-flip-btn");
    var btnPause = document.getElementById("hero-pause-btn");
    var readout = document.getElementById("hero-bloch-readout");

    function resetKick() {
      var ang = Math.random() * Math.PI * 2;
      m = normalize([Math.cos(ang) * 0.88, Math.sin(ang) * 0.88, params.H > 0 ? -0.45 : 0.45]);
      trail = [];
    }

    if (btnPulse) {
      btnPulse.addEventListener("click", resetKick);
    }
    if (btnFlipH) {
      btnFlipH.addEventListener("click", function () {
        params.H = -params.H;
        if (m[2] * params.H > 0.96) {
          m = normalize([0.22, 0.15, m[2]]);
        }
        trail = [];
      });
    }
    if (btnPause) {
      btnPause.addEventListener("click", function () {
        paused = !paused;
        btnPause.textContent = paused ? "继续演化" : "暂停";
      });
    }

    function frame() {
      var dpr = Math.min(window.devicePixelRatio || 1, 2);
      var w = canvas.clientWidth || 440;
      var h = Math.round(w * 0.72);
      if (canvas.width !== w * dpr || canvas.height !== h * dpr) {
        canvas.width = w * dpr;
        canvas.height = h * dpr;
      }

      if (!paused) {
        for (var s = 0; s < 3; s++) {
          m = rk4Step(m, 0.022, params);
        }
        trail.push(m.slice());
        if (trail.length > 210) trail.shift();

        // 若已完全弛豫到极点，自动施加温和的射频激发脉冲以保持演示生动
        if (Math.abs(Math.abs(m[2]) - 1) < 0.002 && Math.hypot(m[0], m[1]) < 0.04) {
          m = normalize([0.75, 0.25, params.H > 0 ? -0.35 : 0.35]);
          trail = [];
        }
      }

      var pal = Spintronics.getCanvasPalette();
      ctx.save();
      ctx.scale(dpr, dpr);
      ctx.fillStyle = pal.bg;
      ctx.fillRect(0, 0, w, h);

      // 细微背景坐标网格
      ctx.strokeStyle = pal.grid;
      ctx.lineWidth = 1;
      for (var gx = 24; gx < w; gx += 24) {
        ctx.beginPath();
        ctx.moveTo(gx, 0);
        ctx.lineTo(gx, h);
        ctx.stroke();
      }
      for (var gy = 24; gy < h; gy += 24) {
        ctx.beginPath();
        ctx.moveTo(0, gy);
        ctx.lineTo(w, gy);
        ctx.stroke();
      }

      var R = Math.min(w, h) * 0.36;
      drawBlochSphere(ctx, pal, w * 0.5, h * 0.52, R, m, trail, params, yaw, pitch);

      // 左上角科学参数角标
      ctx.font = "600 11px Consolas, monospace";
      ctx.fillStyle = pal.muted;
      ctx.fillText("BLOCH SPHERE  |m| = 1", 12, 20);
      ctx.fillStyle = pal.teal;
      ctx.fillText("H_eff = " + (params.H > 0 ? "+1.50" : "-1.50") + " T  |  α = " + params.alpha.toFixed(2), 12, 36);

      ctx.restore();

      if (readout) {
        readout.textContent =
          "m = (" + m[0].toFixed(2) + ", " + m[1].toFixed(2) + ", " + m[2].toFixed(2) + ")";
      }

      requestAnimationFrame(frame);
    }

    requestAnimationFrame(frame);
  }

  /* ========================================================================
     模块 B：lab.html 完整 LLG + STT 数值求解器 (#llg-canvas)
     ======================================================================== */
  function initFullLLGLab() {
    var canvas = document.getElementById("llg-canvas");
    if (!canvas) return;
    var ctx = canvas.getContext("2d");

    var slH = document.getElementById("llg-h");
    var slAlpha = document.getElementById("llg-alpha");
    var slStt = document.getElementById("llg-stt");
    var slTheta = document.getElementById("llg-theta");

    var valH = document.getElementById("llg-h-val");
    var valAlpha = document.getElementById("llg-alpha-val");
    var valStt = document.getElementById("llg-stt-val");
    var valTheta = document.getElementById("llg-theta-val");

    var outMx = document.getElementById("llg-out-mx");
    var outMy = document.getElementById("llg-out-my");
    var outMz = document.getElementById("llg-out-mz");
    var outState = document.getElementById("llg-out-state");

    var params = {
      H: parseFloat(slH.value),
      alpha: parseFloat(slAlpha.value),
      stt: parseFloat(slStt.value)
    };

    var m = [0, 0, 1];
    var trail = [];
    var history = []; // 保存 {mx, my, mz}
    var paused = false;
    var yaw = 0.65;
    var pitch = 0.34;

    function resetFromTheta(deg) {
      var rad = (deg * Math.PI) / 180;
      m = normalize([Math.sin(rad), 0, Math.cos(rad)]);
      trail = [m.slice()];
      history = [{ x: m[0], y: m[1], z: m[2] }];
    }

    function syncLabels() {
      params.H = parseFloat(slH.value);
      params.alpha = parseFloat(slAlpha.value);
      params.stt = parseFloat(slStt.value);
      valH.textContent = params.H.toFixed(2) + " T";
      valAlpha.textContent = params.alpha.toFixed(3);
      valStt.textContent = params.stt.toFixed(2) + " (a_J)";
      valTheta.textContent = slTheta.value + "°";
    }

    [slH, slAlpha, slStt].forEach(function (el) {
      el.addEventListener("input", syncLabels);
    });
    slTheta.addEventListener("input", function () {
      syncLabels();
      resetFromTheta(parseFloat(slTheta.value));
    });

    // 预设实验按钮
    document.querySelectorAll("[data-llg-preset]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var mode = btn.getAttribute("data-llg-preset");
        if (mode === "larmor") {
          slH.value = "1.60";
          slAlpha.value = "0.000";
          slStt.value = "0.00";
          slTheta.value = "55";
        } else if (mode === "damping") {
          slH.value = "1.50";
          slAlpha.value = "0.080";
          slStt.value = "0.00";
          slTheta.value = "135";
        } else if (mode === "stt-switch") {
          slH.value = "1.20";
          slAlpha.value = "0.060";
          slStt.value = "0.22";
          slTheta.value = "14";
        } else if (mode === "reset") {
          // 保持当前参数，仅重置磁矩初值
        }
        syncLabels();
        resetFromTheta(parseFloat(slTheta.value));
        paused = false;
        var pauseBtn = document.getElementById("llg-pause-btn");
        if (pauseBtn) pauseBtn.textContent = "暂停积分";
      });
    });

    var pauseBtn = document.getElementById("llg-pause-btn");
    if (pauseBtn) {
      pauseBtn.addEventListener("click", function () {
        paused = !paused;
        pauseBtn.textContent = paused ? "继续积分" : "暂停积分";
      });
    }

    syncLabels();
    resetFromTheta(parseFloat(slTheta.value));

    function drawOscilloscope(ctx, pal, ox, oy, ow, oh) {
      ctx.save();
      ctx.fillStyle = pal.panelBg;
      ctx.fillRect(ox, oy, ow, oh);
      ctx.strokeStyle = pal.sphereStroke;
      ctx.lineWidth = 1;
      ctx.strokeRect(ox, oy, ow, oh);

      // 水平参考线 (+1, 0, -1)
      var midY = oy + oh * 0.52;
      var amp = oh * 0.36;

      ctx.strokeStyle = pal.grid;
      for (var r = -1; r <= 1; r += 0.5) {
        var yy = midY - r * amp;
        ctx.beginPath();
        ctx.moveTo(ox, yy);
        ctx.lineTo(ox + ow, yy);
        ctx.stroke();
      }
      ctx.strokeStyle = pal.axis;
      ctx.beginPath();
      ctx.moveTo(ox, midY);
      ctx.lineTo(ox + ow, midY);
      ctx.stroke();

      // 标签
      ctx.font = "600 11px Consolas, monospace";
      ctx.fillStyle = pal.muted;
      ctx.fillText("OSCILLOSCOPE: m_x, m_y, m_z (t)", ox + 10, oy + 18);
      ctx.fillText("+1", ox + 6, midY - amp + 4);
      ctx.fillText(" 0", ox + 6, midY + 4);
      ctx.fillText("-1", ox + 6, midY + amp + 4);

      // 图例
      var legY = oy + 18;
      ctx.fillStyle = pal.spinUp;
      ctx.fillText("■ m_x", ox + ow - 148, legY);
      ctx.fillStyle = pal.teal;
      ctx.fillText("■ m_y", ox + ow - 98, legY);
      ctx.fillStyle = pal.spinDown;
      ctx.fillText("■ m_z", ox + ow - 48, legY);

      var maxPts = 260;
      var startX = ox + 30;
      var plotW = ow - 40;

      function plotSeries(key, color, lineW) {
        if (history.length < 2) return;
        ctx.beginPath();
        for (var i = 0; i < history.length; i++) {
          var px = startX + (i / (maxPts - 1)) * plotW;
          var py = midY - history[i][key] * amp;
          if (i === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.strokeStyle = color;
        ctx.lineWidth = lineW;
        ctx.stroke();
      }

      plotSeries("x", pal.spinUp, 1.35);
      plotSeries("y", pal.teal, 1.35);
      plotSeries("z", pal.spinDown, 2.3);

      ctx.restore();
    }

    function frame() {
      var dpr = Math.min(window.devicePixelRatio || 1, 2);
      var w = canvas.clientWidth || 700;
      var h = Math.max(320, Math.round(w * 0.48));
      if (canvas.width !== w * dpr || canvas.height !== h * dpr) {
        canvas.width = w * dpr;
        canvas.height = h * dpr;
      }

      if (!paused) {
        for (var s = 0; s < 4; s++) {
          m = rk4Step(m, 0.018, params);
        }
        trail.push(m.slice());
        if (trail.length > 260) trail.shift();

        history.push({ x: m[0], y: m[1], z: m[2] });
        if (history.length > 260) history.shift();
      }

      var pal = Spintronics.getCanvasPalette();
      ctx.save();
      ctx.scale(dpr, dpr);
      ctx.fillStyle = pal.bg;
      ctx.fillRect(0, 0, w, h);

      var splitX = Math.round(w * 0.48);

      // 左侧网格背景
      ctx.strokeStyle = pal.grid;
      ctx.lineWidth = 1;
      for (var gx = 24; gx < splitX; gx += 24) {
        ctx.beginPath();
        ctx.moveTo(gx, 0);
        ctx.lineTo(gx, h);
        ctx.stroke();
      }
      for (var gy = 24; gy < h; gy += 24) {
        ctx.beginPath();
        ctx.moveTo(0, gy);
        ctx.lineTo(splitX, gy);
        ctx.stroke();
      }

      var R = Math.min(splitX, h) * 0.36;
      drawBlochSphere(ctx, pal, splitX * 0.5, h * 0.53, R, m, trail, params, yaw, pitch);

      ctx.font = "600 11px Consolas, monospace";
      ctx.fillStyle = pal.muted;
      ctx.fillText("3D BLOCH TRAJECTORY (RK4)", 12, 20);
      var jCrit = params.alpha * Math.abs(params.H);
      ctx.fillStyle = params.stt > jCrit && params.H > 0 ? pal.spinDown : pal.teal;
      ctx.fillText("J_c = α·H = " + jCrit.toFixed(3), 12, 36);

      // 右侧示波器
      drawOscilloscope(ctx, pal, splitX + 8, 12, w - splitX - 20, h - 24);

      ctx.restore();

      // 实时数字读数
      if (outMx) outMx.textContent = m[0].toFixed(3);
      if (outMy) outMy.textContent = m[1].toFixed(3);
      if (outMz) outMz.textContent = m[2].toFixed(3);
      if (outState) {
        if (params.alpha === 0 && Math.abs(params.stt) < 0.005) {
          outState.textContent = "等幅拉莫尔进动";
        } else if (m[2] < -0.95) {
          outState.textContent = "已翻转至 -z (AP态)";
        } else if (m[2] > 0.95) {
          outState.textContent = "稳定于 +z (P态)";
        } else if (params.stt > params.alpha * params.H && params.H > 0) {
          outState.textContent = "STT 抗阻尼翻转中";
        } else {
          outState.textContent = "吉尔伯特阻尼弛豫中";
        }
      }

      requestAnimationFrame(frame);
    }

    requestAnimationFrame(frame);
  }

  document.addEventListener("DOMContentLoaded", function () {
    initHeroBloch();
    initFullLLGLab();
  });
})(window);
