import { msg, prefix } from '../locale-render.js';
import type { SiteConfig } from '@opennote/core';
import { layout, esc, scriptUrl } from './layout.js';

/**
 * 知识图谱 — 全屏 SVG d3-force
 *
 * 设计稿:doc/prototype/hf-extras.jsx §12 HFGraph
 *
 * 无 JS fallback:渲染一个静态 <noscript> 提示 + 链接到全部文章列表。
 * d3 通过 esm.sh 加载,数据从 /api/graph 取。
 */
export function renderGraph(config: SiteConfig): string {
  const body = `
    <div class="wsb-graph" data-component="graph">
      <noscript>
        <div class="wsb-graph__noscript">
          <h1>${msg('graphJs')}</h1>
          <p>${msg('enableJs')} <a href="${prefix()}/">${msg('articleList')}</a> · <a href="${prefix()}/tags/index.html">${msg('tagIndex')}</a></p>
        </div>
      </noscript>

      <div class="wsb-graph__layout">
        <!-- canvas wrap -->
        <div class="wsb-graph__canvas" id="wsb-graph-canvas">
          <div class="wsb-graph__grid" aria-hidden="true"></div>
          <svg
            class="wsb-graph__svg"
            id="wsb-graph-svg"
            role="img"
            aria-label="${msg('graph')}"
            viewBox="0 0 800 600"
            preserveAspectRatio="xMidYMid meet"
          >
            <g class="wsb-graph__edges" id="wsb-graph-edges"></g>
            <g class="wsb-graph__nodes" id="wsb-graph-nodes"></g>
          </svg>

          <!-- legend / clusters -->
          <div class="wsb-graph__legend" id="wsb-graph-legend" role="group" aria-label="${msg('legend')}">
            <div class="hf-mono hf-tiny wsb-graph__legend-h">▸ ${msg('clusters')}</div>
            <div class="wsb-graph__legend-list" data-list></div>
          </div>

          <!-- zoom controls -->
          <div class="wsb-graph__zoom" role="toolbar" aria-label="${msg('zoom')}">
            <button type="button" class="ui-btn ui-btn--icon" data-zoom="in" aria-label="${msg('zoomIn')}">+</button>
            <button type="button" class="ui-btn ui-btn--icon" data-zoom="out" aria-label="${msg('zoomOut')}"><span aria-hidden="true">−</span></button>
            <button type="button" class="ui-btn ui-btn--icon" data-zoom="reset" aria-label="${msg('resetView')}"><span aria-hidden="true">⌖</span></button>
          </div>

          <!-- empty / loading -->
          <div class="wsb-graph__overlay" id="wsb-graph-overlay" aria-live="polite">
            <span class="hf-mono hf-tiny hf-muted">${msg('loadingGraph')}</span>
          </div>
        </div>

        <!-- sidebar — selected node info -->
        <aside class="wsb-graph__side" id="wsb-graph-side" aria-label="${msg('nodeDetails')}">
          <div class="hf-mono hf-tiny wsb-graph__side-h">▸ ${msg('selected')}</div>
          <div class="wsb-graph__side-empty" data-empty>
            <p class="hf-muted hf-sm">${msg('selectNode')}</p>
          </div>
          <div class="wsb-graph__side-detail" data-detail hidden>
            <div class="wsb-graph__side-title-row">
              <span class="wsb-graph__side-dot" data-dot aria-hidden="true"></span>
              <h2 class="wsb-graph__side-title" data-title></h2>
            </div>
            <div class="hf-mono hf-tiny hf-muted wsb-graph__side-meta" data-meta></div>
            <p class="hf-sm wsb-graph__side-desc" data-desc></p>
            <div class="wsb-graph__side-actions">
              <a class="ui-btn ui-btn--sm ui-btn--primary" data-open href="#">${msg('open')}</a>
              <button type="button" class="ui-btn ui-btn--sm" data-focus>↗ ${msg('focus')}</button>
            </div>
            <div class="hf-mono hf-tiny wsb-graph__side-h">▸ ${msg('neighbors')} <span data-degree></span></div>
            <ol class="wsb-graph__neighbors" data-neighbors></ol>
          </div>
        </aside>
      </div>
    </div>
    <script type="module" src="${esc(scriptUrl('graph.js'))}"></script>`;

  return layout({
    title: `${msg('graph')} · ${esc(config.site.title)}`,
    description: msg('graphDesc'),
    config,
    body,
    active: '',
    path: '/graph/index.html',
  });
}
