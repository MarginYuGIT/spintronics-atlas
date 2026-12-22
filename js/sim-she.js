/* ==========================================================================
   sim-she.js — 实时物理仿真 3：自旋霍尔效应 (SHE) 与 SOT 三端磁矩翻转演示
   展示：重金属沟道 (Pt / β-W / β-Ta) 中的横向自旋分离、纯自旋流注入与自由层磁矩偏转
   ========================================================================== */
(function (global) {
  "use strict";

  var Spintronics = (global.Spintronics = global.Spintronics || {});

  var MATERIALS = {
    pt: { name: "Pt (铂)", thetaSH: 0.12, note: "正自旋霍尔角 θ_SH > 0" },
    w: { name: "β-W (β相钨)", thetaSH: -0.35, note: "巨负自旋霍尔角 θ_SH < 0" },
    ta: { name: "β-Ta (β相钽)", thetaSH: -0.15, note: "负自旋霍尔角 θ_SH < 0" }
  };

  function initSHESimulator() {
    var canvas = document.getElementById("she-canvas");
    if (!canvas) return;
    var ctx = canvas.getContext("2d");

    var selMat = document.getElementById("she-material");
    var slCurrent = document.getElementById("she-current");
    var valCurrent = document.getElementById("she-current-val");

    var outTheta = document.getElementById("she-out-theta");
    var outJs = document.getElementById("she-out-js");
    var outPol = document.getElementById("she-out-pol");
    var outMag = document.getElementById("she-out-mag");

    var state = {
      matKey: selMat ? selMat.value : "w",
      jc: slCurrent ? parseFloat(slCurrent.value) : 6.0, // 单位 10^11 A/m^2
      fmAngle: 0 // 自由层磁矩平滑偏转角（-1 表示 -y，+1 表示 +y）
    };

    var electrons = [];
    for (var i = 0; i < 42; i++) {
      electrons.push(spawnElectron(Math.random()));
    }

    function spawnElectron(xFrac) {
      return {
        x: xFrac !== undefined ? xFrac : Math.random(),
        y: 0.25 + Math.random() * 0.5,
        spin: Math.random() < 0.5 ? 1 : -1 // +1 (+y, blue), -1 (-y, red)
      };
    }

    function syncControls() {
      state.matKey = selMat.value;
      state.jc = parseFloat(slCurrent.value);
      valCurrent.textContent = (state.jc >= 0 ? "+" : "") + state.jc.toFixed(1) + " ×10¹¹ A/m²";
    }

    selMat.addEventListener("change", syncControls);
    slCurrent.addEventListener("input", syncControls);

    document.querySelectorAll("[data-she-jc]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        slCurrent.value = btn.getAttribute("data-she-jc");
        syncControls();
      });
    });

    syncControls();

    function frame() {
      var mat = MATERIALS[state.matKey] || MATERIALS.w;
      var thetaSH = mat.thetaSH;
      // 注入顶界面的自旋流有效极化方向符号 = sign(thetaSH * Jc)
      var jsSigned = thetaSH * state.jc; // 10^11 A/m^2 等效自旋流密度
      var targetMag = Math.max(-1, Math.min(1, jsSigned * 0.85));
      state.fmAngle += (targetMag - state.fmAngle) * 0.08;

      var dpr = Math.min(window.devicePixelRatio || 1, 2);
      var w = canvas.clientWidth || 700;
      var h = Math.max(300, Math.round(w * 0.44));
      if (canvas.width !== w * dpr || canvas.height !== h * dpr) {
        canvas.width = w * dpr;
        canvas.height = h * dpr;
      }

      var pal = Spintronics.getCanvasPalette();
      ctx.save();
      ctx.scale(dpr, dpr);
      ctx.fillStyle = pal.bg;
      ctx.fillRect(0, 0, w, h);

      // 布局参数
      var padX = 36;
      var hmW = w - padX * 2;
      var hmH = Math.round(h * 0.36);
      var hmY = Math.round(h * 0.54);

      var fmW = Math.round(hmW * 0.42);
      var fmH = Math.round(h * 0.22);
      var fmX = Math.round((w - fmW) * 0.5);
      var fmY = hmY - fmH;

      var readW = Math.round(fmW * 0.52);
      var readH = Math.round(h * 0.14);
      var readX = Math.round((w - readW) * 0.5);
      var readY = fmY - readH - 8;

      // 标题角标
      ctx.font = "600 11px Consolas, monospace";
      ctx.fillStyle = pal.muted;
      ctx.fillText("3-TERMINAL SOT ARCHITECTURE: " + mat.name + " / CoFeB / MgO", 18, 22);
      ctx.fillStyle = pal.teal;
      ctx.fillText("J_s = θ_SH · (ħ/2e) · (J_c × σ)", w - 235, 22);

      // 1. 顶部读出端 (MgO + 固定层，示意读写分离)
      ctx.fillStyle = pal.barrier;
      ctx.fillRect(readX, fmY - 8, readW, 8);
      ctx.strokeStyle = pal.teal;
      ctx.lineWidth = 1;
      ctx.strokeRect(readX, fmY - 8, readW, 8);

      ctx.fillStyle = pal.fmPinned;
      ctx.fillRect(readX, readY, readW, readH);
      ctx.strokeStyle = pal.spinUp;
      ctx.strokeRect(readX, readY, readW, readH);

      ctx.font = "600 10px Consolas, monospace";
      ctx.fillStyle = pal.spinUp;
      ctx.fillText("读出固定层 (T_read)", readX + 10, readY + readH * 0.56);

      // 2. 铁磁自由层 FM (CoFeB)
      ctx.fillStyle = pal.fmFree;
      ctx.fillRect(fmX, fmY, fmW, fmH);
      ctx.strokeStyle = pal.spinDown;
      ctx.lineWidth = 1.6;
      ctx.strokeRect(fmX, fmY, fmW, fmH);

      ctx.fillStyle = pal.text;
      ctx.font = "600 11px Consolas, monospace";
      ctx.fillText("自由层 CoFeB", fmX + 10, fmY + 18);

      // 绘制自由层磁矩矢量（受 SOT 驱动左右偏转）
      var fcx = fmX + fmW * 0.5;
      var fcy = fmY + fmH * 0.62;
      var arrowSpan = fmW * 0.28 * state.fmAngle;
      var mCol = state.fmAngle >= 0 ? pal.spinUp : pal.spinDown;

      if (Math.abs(state.fmAngle) > 0.08) {
        ctx.strokeStyle = mCol;
        ctx.fillStyle = mCol;
        ctx.lineWidth = 3.2;
        ctx.beginPath();
        ctx.moveTo(fcx - arrowSpan, fcy);
        ctx.lineTo(fcx + arrowSpan, fcy);
        ctx.stroke();

        var tipX = fcx + arrowSpan;
        var dir = state.fmAngle >= 0 ? 1 : -1;
        ctx.beginPath();
        ctx.moveTo(tipX, fcy);
        ctx.lineTo(tipX - dir * 10, fcy - 6);
        ctx.lineTo(tipX - dir * 10, fcy + 6);
        ctx.closePath();
        ctx.fill();
      } else {
        ctx.fillStyle = pal.muted;
        ctx.font = "11px Consolas, monospace";
        ctx.fillText("无净力矩 (J_c ≈ 0)", fcx - 52, fcy + 4);
      }

      // 3. 重金属写入沟道 HM
      ctx.fillStyle = pal.panelBg;
      ctx.fillRect(padX, hmY, hmW, hmH);
      ctx.strokeStyle = pal.axis;
      ctx.lineWidth = 1.5;
      ctx.strokeRect(padX, hmY, hmW, hmH);

      ctx.font = "600 11px Consolas, monospace";
      ctx.fillStyle = pal.muted;
      ctx.fillText("写入端 T₁", padX, hmY + hmH + 17);
      ctx.fillText("重金属沟道 (" + mat.name + ")", w * 0.5 - 75, hmY + hmH + 17);
      ctx.fillText("写入端 T₂", padX + hmW - 58, hmY + hmH + 17);

      // 界面处垂直注入的纯自旋流 J_s 指示箭头
      if (Math.abs(jsSigned) > 0.15) {
        var topSpinCol = jsSigned > 0 ? pal.spinUp : pal.spinDown;
        ctx.strokeStyle = topSpinCol;
        ctx.fillStyle = topSpinCol;
        ctx.lineWidth = 1.8;
        for (var k = 0; k < 4; k++) {
          var ax = fmX + fmW * (0.2 + k * 0.2);
          ctx.beginPath();
          ctx.moveTo(ax, hmY + 14);
          ctx.lineTo(ax, hmY - 6);
          ctx.stroke();
          ctx.beginPath();
          ctx.moveTo(ax, hmY - 9);
          ctx.lineTo(ax - 4, hmY - 2);
          ctx.lineTo(ax + 4, hmY - 2);
          ctx.closePath();
          ctx.fill();
        }
        ctx.font = "700 10px Consolas, monospace";
        ctx.fillText("纯自旋流 J_s 注入 ↑", fmX + fmW + 8, hmY - 2);
      }

      // 电子运动与横向自旋霍尔偏转动画
      // 电子漂移速度与电荷流方向相反（v_e ∝ -J_c）
      var driftVx = -state.jc * 0.0014;
      for (var e = 0; e < electrons.length; e++) {
        var el = electrons[e];
        el.x += driftVx;

        // 自旋相关横向漂移：偏转方向由 spin * thetaSH * Jc 决定
        var deflectVy = -el.spin * thetaSH * state.jc * 0.0065;
        el.y += deflectVy;

        // 限制在重金属上下界面内（代表界面自旋积累）
        if (el.y < 0.08) el.y = 0.08;
        if (el.y > 0.92) el.y = 0.92;

        // 若漂出左右端，重新从另一端注入中心区域
        if (el.x < 0) {
          el.x = 1;
          el.y = 0.28 + Math.random() * 0.44;
        } else if (el.x > 1) {
          el.x = 0;
          el.y = 0.28 + Math.random() * 0.44;
        }

        var ex = padX + 8 + el.x * (hmW - 16);
        var ey = hmY + el.y * hmH;
        var col = el.spin === 1 ? pal.spinUp : pal.spinDown;

        ctx.beginPath();
        ctx.arc(ex, ey, 4.3, 0, Math.PI * 2);
        ctx.fillStyle = col;
        ctx.fill();

        // 符号标记（⊙ 表示 +y 垂直纸面向外，⊗ 表示 -y 垂直纸面向内）
        ctx.fillStyle = "#ffffff";
        if (el.spin === 1) {
          ctx.beginPath();
          ctx.arc(ex, ey, 1.4, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.strokeStyle = "#ffffff";
          ctx.lineWidth = 1.1;
          ctx.beginPath();
          ctx.moveTo(ex - 2, ey - 2);
          ctx.lineTo(ex + 2, ey + 2);
          ctx.moveTo(ex + 2, ey - 2);
          ctx.lineTo(ex - 2, ey + 2);
          ctx.stroke();
        }
      }

      // 电荷流方向标注
      if (Math.abs(state.jc) > 0.2) {
        var jcDir = state.jc > 0 ? "J_c ⟶ (+x)" : "⟵ J_c (-x)";
        ctx.font = "700 11px Consolas, monospace";
        ctx.fillStyle = pal.amber;
        ctx.fillText(jcDir, padX + 10, hmY + 18);
      }

      ctx.restore();

      // 更新读数面板
      if (outTheta) outTheta.textContent = (thetaSH > 0 ? "+" : "") + thetaSH.toFixed(2);
      if (outJs) outJs.textContent = Math.abs(jsSigned).toFixed(2) + " ×10¹¹ A/m²";
      if (outPol) {
        outPol.textContent =
          Math.abs(jsSigned) < 0.05
            ? "无积累"
            : jsSigned > 0
            ? "+y 自旋积累 (⊙ 钴蓝)"
            : "-y 自旋积累 (⊗ 朱红)";
      }
      if (outMag) {
        outMag.textContent =
          Math.abs(jsSigned) < 0.25
            ? "未达到翻转阈值"
            : jsSigned > 0
            ? "驱动自由层转向 +y"
            : "驱动自由层转向 -y";
      }

      requestAnimationFrame(frame);
    }

    requestAnimationFrame(frame);
  }

  document.addEventListener("DOMContentLoaded", initSHESimulator);
})(window);
