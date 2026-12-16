---
layout: atelier
title: Research
permalink: /research/
author_profile: false
section_key: research
excerpt: Explore published liquid crystal experiments and interactive illustrations of molecular order, defects and structured light.
---

<div class="page-content" markdown="0">
<div class="opening">
<h1>Research</h1>
<nav class="jump" aria-label="Research themes"><a href="#experiments" id="lab-link" hidden>In the lab</a><a href="#elasticity-order">01 Order</a><a href="#defects-boundaries">02 Defects</a><a href="#soft-photonics">03 Light</a></nav>
</div>
<section class="lab" id="experiments" hidden aria-label="Explore images from the papers">
 <div class="labText">
  <div class="number">In the lab <span>Published images</span></div>
  <h2 id="question" aria-live="polite">Can one pattern reflect <em>three colors?</em></h2>
  <p id="labcopy">We wrote a pattern into a liquid crystal with light. As the electric field grew stronger, the pattern remained visible while its reflected color shifted from red to green to blue.</p>
  <div role="group" class="switch" aria-label="Choose an experiment">
   <button data-image="/images/research/sciadv-2019-fig4.jpg" data-exp="sa" aria-pressed="true">Field strength</button><button data-image="/images/research/ncomms-2022-fig2.png" data-exp="nc" aria-pressed="false">Frequency</button>
  </div>
  <div class="labCredit">
   <div id="source-sa">© C.-L. Yuan et al. · <a href="https://doi.org/10.1126/sciadv.aax9501" target="_blank" rel="noopener">Science Advances (2019) ↗</a><br>Fig. 4B · Cropped panels · <a href="https://creativecommons.org/licenses/by-nc/4.0/" target="_blank" rel="noopener">CC BY-NC 4.0</a></div>
   <div id="source-nc" hidden>© B. Liu, C.-L. Yuan, H.-L. Hu et al. · <a href="https://doi.org/10.1038/s41467-022-30486-2" target="_blank" rel="noopener">Nature Communications (2022) ↗</a><br>Fig. 2a · Cropped panels · <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener">CC BY 4.0</a></div>
  </div>
 </div>
 <figure class="experiment">
  <div class="picbar"><div id="patterns" role="group" aria-label="Choose pattern"><button data-i="0" aria-pressed="true">Rings</button><button data-i="1" aria-pressed="false">Fresnel lens</button><button data-i="2" aria-pressed="false">Grating</button></div>
  <span id="fixed" hidden>Fixed field · 0.52 V/μm</span>
  <button id="showfigure" aria-haspopup="dialog">Full figure ↗</button></div>
  <div class="viewplate"><button id="enlarged" aria-label="Open source figure"></button><div role="group" aria-label="Recorded images" class="samples" id="samples"></div></div>
  <div class="setting-line"><label for="state" id="setting">Electric field</label><output id="value" for="state" aria-live="polite"></output></div>
  <input type="range" id="state" min="0" max="2" value="1" step="1" aria-describedby="stateHint">
  <div id="stateHint">Three recorded fields. Select a frame or drag the slider.</div>
 </figure>
</section>
<div class="chapters" aria-label="Interactive illustrations">
<section class="chapter" id="elasticity-order">
<div class="topic">
<div class="number">01 <span>Elasticity &amp; Order</span></div>
<h2>How does a helix <em>choose a color?</em></h2>
<p>I look for liquid crystals that bend easily. In these materials, an electric field can stabilize a helix in which the molecules tilt toward its axis. Increase the field and the helix tightens, shifting the reflected color toward blue.</p>
<ul class="refs">
<li><a target="_blank" rel="noopener" href="https://doi.org/10.1002/adma.202507000">Electric and thermal tuning <small>Advanced Materials · 2025 ↗</small></a></li>
<li><a target="_blank" rel="noopener" href="https://doi.org/10.1126/sciadv.aax9501">Transforming a soft helix <small>Science Advances · 2019 ↗</small></a></li>
</ul>
</div>
<figure class="piece" data-effect="spiral" data-number="01" data-title="Molecular order">
<div class="art"><img src="/assets/atelier/order.webp" width="980" height="700" alt="Tilted, glass-like rods showing how the local molecular orientation turns along a helix"><canvas aria-label="Molecular orientations in a liquid crystal helix. Use the electric field slider to change the pitch."></canvas><button type="button" hidden class="expand" aria-haspopup="dialog" aria-label="Expand scene"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9V4H9M15 4H20V9M20 15V20H15M9 20H4V15"/></svg></button></div>
<div class="tune"><label for="pitch">Electric field</label><input type="range" id="pitch" min="0" max="100" value="64"><output for="pitch">Cyan</output></div>
<figcaption>Each rod represents the local molecular orientation. Drag right to shorten the pitch.</figcaption>
</figure>
</section>
<section class="chapter" id="defects-boundaries">
<div class="topic">
<div class="number">02 <span>Defects &amp; Boundaries</span></div>
<h2>Where does order <em>break?</em></h2>
<p>A liquid crystal can meet conflicting demands at its boundaries. I study where defects form and how light can guide their arrangement. In smectic films, we use patterns of light to write a relief into the surface.</p>
<ul class="refs">
<li><a target="_blank" rel="noopener" href="https://doi.org/10.1002/adom.202500233">Programming smectic defects <small>Advanced Optical Materials · 2025 ↗</small></a></li>
<li><a target="_blank" rel="noopener" href="https://doi.org/10.1002/adma.202211521">Writing surface patterns <small>Advanced Materials · 2023 ↗</small></a></li>
</ul>
</div>
<figure class="piece" data-effect="defects" data-number="02" data-title="Defect pair">
<div class="art"><img src="/assets/atelier/defects.webp" width="980" height="700" alt="Curved gold and cyan lines converging on two defects"><canvas aria-label="An illustrative pair of opposite half-integer defects"></canvas><button type="button" hidden class="expand" aria-haspopup="dialog" aria-label="Expand scene"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9V4H9M15 4H20V9M20 15V20H15M9 20H4V15"/></svg></button></div>
<div class="tune"><label for="pair">Convergence</label><input type="range" id="pair" min="0" max="100" value="24"><output for="pair">Apart</output></div>
<figcaption>Drag the +½ and −½ defects together. In this nematic model, they cancel and the alignment becomes uniform.</figcaption>
</figure>
</section>
<section class="chapter" id="soft-photonics">
<div class="topic">
<div class="number">03 <span>Soft Photonics</span></div>
<h2>Can we give light <em>a twist?</em></h2>
<p>I use light to write a pattern into a film of liquid crystal polymer. The pattern controls how the phase of a passing beam varies across its width. As the beam travels, that hidden pattern takes shape in the light.</p>
<ul class="refs">
<li><a target="_blank" rel="noopener" href="https://doi.org/10.1002/adfm.78528">Tricomi–Gaussian beams <small>Advanced Functional Materials · 2026 ↗</small></a></li>
<li><a target="_blank" rel="noopener" href="https://doi.org/10.1002/adfm.75304">Liquid crystal holography <small>Advanced Functional Materials · 2026 ↗</small></a></li>
</ul>
</div>
<figure class="piece" data-effect="vortex" data-number="03" data-title="Optical vortex">
<div class="art"><img src="/assets/atelier/vortex.webp" width="980" height="700" alt="Violet light curling around a dark center"><canvas aria-label="An imagined vortex with variable twist"></canvas><button type="button" hidden class="expand" aria-haspopup="dialog" aria-label="Expand scene"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9V4H9M15 4H20V9M20 15V20H15M9 20H4V15"/></svg></button></div>
<div class="tune"><label for="twist">Twist</label><input type="range" id="twist" min="0" max="100" value="24"><output for="twist">Loose</output></div>
<figcaption>Drag across the vortex to wind the spiral more tightly. The effect illustrates a twisting wavefront.</figcaption>
</figure>
</section>
</div>
<dialog class="theatre" aria-label="Interactive liquid crystal illustrations">
<div class="film-nav"><span class="film-mark">Conglong Yuan</span><strong aria-live="polite"></strong><button type="button" class="exit" aria-label="Close scene">×</button></div>
<div class="film-body"></div>
<div class="film-steps"><button type="button" class="prev">← Previous</button><span>Artistic illustration</span><button type="button" class="forward">Next →</button></div>
</dialog>
<a class="next" href="/publications/">Read the papers <span>→</span></a>
</div>
