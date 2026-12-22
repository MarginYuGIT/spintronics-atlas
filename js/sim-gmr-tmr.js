/* ==========================================================================
   sim-gmr-tmr.js — 实时物理仿真 2：GMR 自旋阀 / TMR 磁隧道结双通道输运模拟器
   展示：FM1(固定层) / 势垒或金属层 / FM2(自由层) 的自旋极化电子输运 + R(θ) 曲线
   ========================================================================== */
(function (global) {
  "use strict";

  var Spintronics = (global.Spintronics = global.Spintronics || {});

  function initMTJSimulator() {
    var canvas = document.getElementById("mtj-canvas");
    if (!canvas) return;
    var ctx = canvas.getContext("2d");

    var selMode = document.getElementById("mtj-mode");
    var slAngle = document.getElementById("mtj-angle");
    var slP = document.getElementById("mtj-pol");
    var btnSweep = document.getElementById("mtj-sweep-btn");

    var valAngle = document.getElementById("mtj-angle-val");
    var valP = document.getElementById("mtj-pol-val");

    var outMR = document.getElementById("mtj-out-mr");
    var outRes = document.getElementById("mtj-out-res");
    var outCond = document.getElementById("mtj-out-cond");
    var outCfg = document.getElementById("mtj-out-cfg");

    var state = {
      mode: selMode ? selMode.value : "tmr",
      angleDeg: slAngle ? parseFloat(slAngle.value) : 0,
      pol: slP ? parseFloat(slP.value) : 0.72,
      sweeping: false
    };

    // 电子粒子池：每个粒子携带自旋 (+1 向上, -1 向下)
    var particles = [];
    for (var i = 0; i < 34; i++) {
      particles.push(createParticle(Math.random()));
    }

    function createParticle(xFrac) {
      var spin = Math.random() < 0.5 ? 1 : -1;
      return {
        x: xFrac !== undefined ? xFrac : 0.02,
        y: 0.18 + Math.random() * 0.64,
        vx: 0.0055 + Math.random() * 0.0025,
        vy: 0,
        spin: spin,
        scattered: false,
        alpha: 1
      };
    }

    /* 计算物理指标：GMR 双通道模型 / TMR Jullière + Slonczewski 角度依赖 */
    function computePhysics(thetaDeg, pol, mode) {
      var rad = (thetaDeg * Math.PI) / 180;
      var cosHalf2 = Math.pow(Math.cos(rad / 2), 2);
      var sinHalf2 = Math.pow(Math.sin(rad / 2), 2);

      var Rp, Rap, mrRatio;
      if (mode === "tmr") {
        // Jullière 模型：TMR = 2 P^2 / (1 - P^2)
        var pEff = Math.min(0.92, pol);
        mrRatio = (2 * pEff * pEff) / (1 - pEff * pEff);
        Rp = 1.0; // 归一化平行态电阻 (kΩ)
        Rap = Rp * (1 + mrRatio);
      } else {
        // GMR 莫特双通道电阻模型（Co/Cu/Co 室温典型值 ~10%–75%）
        var beta = pol * 0.78;
        // R_P = 2 R0 (1 - beta^2), R_AP = 2 R0 => GMR = beta^2 / (1 - beta^2)
        mrRatio = (beta * beta) / Math.max(0.15, 1 - beta * beta);
        Rp = 0.05; // 金属自旋阀电阻远小于隧道结（单位 kΩ 即 50 Ω）
        Rap = Rp * (1 + mrRatio);
      }

      var Gp = 1 / Rp;
      var Gap = 1 / Rap;
      var G = Gp * cosHalf2 + Gap * sinHalf2;
      var R = 1 / G;

      return {
        Rp: Rp,
        Rap: Rap,
        R: R,
        G: G,
        mrPercent: mrRatio * 100,
        transProbUp: 0.25 + 0.72 * cosHalf2,
        transProbDown: 0.22 + 0.58 * sinHalf2
      };
    }

    function syncControls() {
      state.mode = selMode.value;
      state.angleDeg = parseFloat(slAngle.value);
      state.pol = parseFloat(slP.value);
      valAngle.textContent = Math.round(state.angleDeg) + "°";
      valP.textContent = state.pol.toFixed(2);
    }

    selMode.addEventListener("change", syncControls);
    slAngle.addEventListener("input", function () {
      state.sweeping = false;
      if (btnSweep) btnSweep.textContent = "自动扫描夹角 θ";
      syncControls();
    });
    slP.addEventListener("input", syncControls);

    if (btnSweep) {
      btnSweep.addEventListener("click", function () {
        state.sweeping = !state.sweeping;
        btnSweep.textContent = state.sweeping ? "停止扫描" : "自动扫描夹角 θ";
      });
    }

    document.querySelectorAll("[data-mtj-angle]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        state.sweeping = false;
        if (btnSweep) btnSweep.textContent = "自动扫描夹角 θ";
        slAngle.value = btn.getAttribute("data-mtj-angle");
        syncControls();
      });
    });

    syncControls();

    function drawMagArrow(ctx, cx, cy, angleRad, len, color) {
      var dx = Math.sin(angleRad) * len;
      var dy = -Math.cos(angleRad) * len;
      var x1 = cx - dx * 0.5;
      var y1 = cy - dy * 0.5;
      var x2 = cx + dx * 0.5;
      var y2 = cy + dy * 0.5;
      var ang = Math.atan2(y2 - y1, x2 - x1);

      ctx.save();
      ctx.strokeStyle = color;
      ctx.fillStyle = color;
      ctx.lineWidth = 3;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(x2, y2);
      ctx.lineTo(x2 - 10 * Math.cos(ang - 0.42), y2 - 10 * Math.sin(ang - 0.42));
      ctx.lineTo(x2 - 10 * Math.cos(ang + 0.42), y2 - 10 * Math.sin(ang + 0.42));
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }

    function drawCurve(ctx, pal, cx, cy, cw, ch, phys) {
      ctx.save();
      ctx.fillStyle = pal.panelBg;
      ctx.fillRect(cx, cy, cw, ch);
      ctx.strokeStyle = pal.sphereStroke;
      ctx.lineWidth = 1;
      ctx.strokeRect(cx, cy, cw, ch);

      var padL = 42;
      var padR = 16;
      var padT = 30;
      var padB = 30;
      var pw = cw - padL - padR;
      var ph = ch - padT - padB;

      ctx.font = "600 11px Consolas, monospace";
      ctx.fillStyle = pal.muted;
      ctx.fillText("R(θ) ANGULAR MAGNETORESISTANCE", cx + 10, cy + 18);

      // 网格与坐标轴
      ctx.strokeStyle = pal.grid;
      for (var g = 0; g <= 4; g++) {
        var gy = cy + padT + (g / 4) * ph;
        ctx.beginPath();
        ctx.moveTo(cx + padL, gy);
        ctx.lineTo(cx + padL + pw, gy);
        ctx.stroke();
      }
      ctx.strokeStyle = pal.axis;
      ctx.beginPath();
      ctx.moveTo(cx + padL, cy + padT);
      ctx.lineTo(cx + padL, cy + padT + ph);
      ctx.lineTo(cx + padL + pw, cy + padT + ph);
      ctx.stroke();

      // x 轴刻度
      [0, 90, 180, 270, 360].forEach(function (deg) {
        var xx = cx + padL + (deg / 360) * pw;
        ctx.fillStyle = pal.muted;
        ctx.font = "10px Consolas, monospace";
        ctx.fillText(deg + "°", xx - 10, cy + padT + ph + 15);
      });

      var rMin = phys.Rp * 0.85;
      var rMax = phys.Rap * 1.12;
      var rSpan = Math.max(0.01, rMax - rMin);

      // 绘制 R(θ) 曲线
      ctx.beginPath();
      for (var d = 0; d <= 360; d += 3) {
        var p = computePhysics(d, state.pol, state.mode);
        var px = cx + padL + (d / 360) * pw;
        var py = cy + padT + ph - ((p.R - rMin) / rSpan) * ph;
        if (d === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.strokeStyle = pal.spinUp;
      ctx.lineWidth = 2.2;
      ctx.stroke();

      // 标注 P 态与 AP 态
      var yP = cy + padT + ph - ((phys.Rp - rMin) / rSpan) * ph;
      var yAP = cy + padT + ph - ((phys.Rap - rMin) / rSpan) * ph;
      ctx.fillStyle = pal.teal;
      ctx.fillText("R_P", cx + 6, yP + 3);
      ctx.fillStyle = pal.spinDown;
      ctx.fillText("R_AP", cx + 4, yAP + 3);

      // 当前工作点
      var curX = cx + padL + (state.angleDeg / 360) * pw;
      var curY = cy + padT + ph - ((phys.R - rMin) / rSpan) * ph;

      ctx.strokeStyle = pal.spinDown;
      ctx.setLineDash([3, 3]);
      ctx.beginPath();
      ctx.moveTo(curX, cy + padT + ph);
      ctx.lineTo(curX, curY);
      ctx.stroke();
      ctx.setLineDash([]);

      ctx.beginPath();
      ctx.arc(curX, curY, 5, 0, Math.PI * 2);
      ctx.fillStyle = pal.spinDown;
      ctx.fill();

      ctx.restore();
    }

    function frame() {
      if (state.sweeping) {
        state.angleDeg = (state.angleDeg + 0.8) % 360;
        slAngle.value = String(Math.round(state.angleDeg));
        valAngle.textContent = Math.round(state.angleDeg) + "°";
      }

      var phys = computePhysics(state.angleDeg, state.pol, state.mode);

      var dpr = Math.min(window.devicePixelRatio || 1, 2);
      var w = canvas.clientWidth || 700;
      var h = Math.max(310, Math.round(w * 0.45));
      if (canvas.width !== w * dpr || canvas.height !== h * dpr) {
        canvas.width = w * dpr;
        canvas.height = h * dpr;
      }

      var pal = Spintronics.getCanvasPalette();
      ctx.save();
      ctx.scale(dpr, dpr);
      ctx.fillStyle = pal.bg;
      ctx.fillRect(0, 0, w, h);

      var stageW = Math.round(w * 0.56);
      var topPad = 42;
      var botPad = 36;
      var layerH = h - topPad - botPad;

      // 三层结构几何：FM1 | Spacer | FM2
      var xFM1 = 22;
      var wFM1 = stageW * 0.34;
      var xBar = xFM1 + wFM1;
      var wBar = state.mode === "tmr" ? stageW * 0.11 : stageW * 0.16;
      var xFM2 = xBar + wBar;
      var wFM2 = stageW * 0.34;

      // 标题
      ctx.font = "600 11px Consolas, monospace";
      ctx.fillStyle = pal.muted;
      ctx.fillText(
        state.mode === "tmr"
          ? "MTJ STACK: CoFeB / MgO(001) / CoFeB"
          : "SPIN VALVE: Co / Cu / Co (GMR)",
        22,
        22
      );

      // 绘制三层膜
      ctx.fillStyle = pal.fmPinned;
      ctx.fillRect(xFM1, topPad, wFM1, layerH);
      ctx.strokeStyle = pal.spinUp;
      ctx.lineWidth = 1.4;
      ctx.strokeRect(xFM1, topPad, wFM1, layerH);

      ctx.fillStyle = pal.barrier;
      ctx.fillRect(xBar, topPad, wBar, layerH);
      ctx.strokeStyle = pal.teal;
      ctx.strokeRect(xBar, topPad, wBar, layerH);

      ctx.fillStyle = pal.fmFree;
      ctx.fillRect(xFM2, topPad, wFM2, layerH);
      ctx.strokeStyle = pal.spinDown;
      ctx.strokeRect(xFM2, topPad, wFM2, layerH);

      // 层底部标签
      ctx.font = "600 11px Consolas, monospace";
      ctx.fillStyle = pal.text;
      ctx.fillText("固定层 FM₁", xFM1 + 10, topPad + layerH + 18);
      ctx.fillStyle = pal.teal;
      ctx.fillText(state.mode === "tmr" ? "MgO" : "Cu", xBar + 6, topPad + layerH + 18);
      ctx.fillStyle = pal.text;
      ctx.fillText("自由层 FM₂ (θ=" + Math.round(state.angleDeg) + "°)", xFM2 + 4, topPad + layerH + 18);

      // 层内磁化大箭头
      drawMagArrow(ctx, xFM1 + wFM1 * 0.5, topPad + layerH * 0.5, 0, Math.min(72, layerH * 0.42), pal.spinUp);
      drawMagArrow(
        ctx,
        xFM2 + wFM2 * 0.5,
        topPad + layerH * 0.5,
        (state.angleDeg * Math.PI) / 180,
        Math.min(72, layerH * 0.42),
        pal.spinDown
      );

      // 更新并绘制电子输运粒子
      var totalSpanX = xFM2 + wFM2 - xFM1 + 16;
      var barMidFrac = (xBar + wBar * 0.5 - xFM1) / totalSpanX;

      for (var i = 0; i < particles.length; i++) {
        var pt = particles[i];
        var prevX = pt.x;
        pt.x += pt.vx;
        pt.y += pt.vy;

        // 穿过势垒进入 FM2 时判定自旋匹配散射/隧穿概率
        if (!pt.scattered && prevX < barMidFrac && pt.x >= barMidFrac) {
          // 在 FM1 中多数自旋为 +1；在 FM2 中顺磁化分量决定透射率
          var passProb =
            pt.spin === 1
              ? phys.transProbUp * (0.4 + 0.6 * state.pol)
              : (1 - state.pol * 0.72) * phys.transProbDown;

          if (Math.random() > passProb) {
            pt.scattered = true;
            pt.vx = -Math.abs(pt.vx) * 0.85;
            pt.vy = (Math.random() - 0.5) * 0.008;
          }
        }

        if (pt.scattered) {
          pt.alpha -= 0.025;
        }

        if (pt.x > 1.03 || pt.x < -0.02 || pt.alpha <= 0.05 || pt.y < 0.08 || pt.y > 0.92) {
          particles[i] = createParticle(0.0);
          continue;
        }

        var px = xFM1 - 8 + pt.x * totalSpanX;
        var py = topPad + pt.y * layerH;
        var col = pt.spin === 1 ? pal.spinUp : pal.spinDown;

        ctx.save();
        ctx.globalAlpha = Math.max(0, pt.alpha);
        ctx.beginPath();
        ctx.arc(px, py, 4.2, 0, Math.PI * 2);
        ctx.fillStyle = col;
        ctx.fill();

        // 电子自旋小箭头 (↑ 或 ↓)
        ctx.strokeStyle = "#ffffff";
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(px, py + (pt.spin === 1 ? 2.5 : -2.5));
        ctx.lineTo(px, py + (pt.spin === 1 ? -2.5 : 2.5));
        ctx.stroke();
        ctx.restore();
      }

      // 右侧 R(θ) 曲线图
      drawCurve(ctx, pal, stageW + 6, 12, w - stageW - 18, h - 24, phys);

      ctx.restore();

      // 更新实时读数面板
      if (outMR) outMR.textContent = phys.mrPercent.toFixed(1) + "%";
      if (outRes) {
        outRes.textContent =
          state.mode === "tmr"
            ? phys.R.toFixed(2) + " kΩ"
            : (phys.R * 1000).toFixed(1) + " Ω";
      }
      if (outCond) {
        outCond.textContent = ((phys.G / (1 / phys.Rp)) * 100).toFixed(1) + "% G_P";
      }
      if (outCfg) {
        var normAng = Math.abs(((state.angleDeg + 180) % 360) - 180);
        if (normAng < 25) outCfg.textContent = "平行态 P（低阻态 0）";
        else if (normAng > 155) outCfg.textContent = "反平行态 AP（高阻态 1）";
        else outCfg.textContent = "非共线中间态";
      }

      requestAnimationFrame(frame);
    }

    requestAnimationFrame(frame);
  }

  document.addEventListener("DOMContentLoaded", initMTJSimulator);
})(window);
