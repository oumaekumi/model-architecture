import { useState } from "react";
import type { OpNode, Tab } from "../types";
import { guideText } from "./guide-text";
import { CHECKPOINT_URL } from "./sources";
import { pinSource } from "./operators";
import "./guide.css";

export type FlashDetailTab = Tab | "guide";

const examples = [
  { position: 13, label: "位置 13" },
  { position: 2048, label: "第 17 块起点" },
  { position: 1048511, label: "百万上下文" },
] as const;

export function selectionAt(position: number) {
  const block = Math.floor(position / 128);
  const currentTokens = position % 128 + 1;
  const historyBlocks = Math.min(block, 15);
  return { block, currentTokens, historyBlocks, selected: historyBlocks * 128 + currentTokens };
}

function ContextExample() {
  const [position, setPosition] = useState<number>(1048511);
  const { block, currentTokens, historyBlocks, selected } = selectionAt(position);
  const visible = position + 1;
  const number = (value: number) => value.toLocaleString("en-US");
  return <section className="flash-example">
    <h3>同一查询位置的两种计算</h3>
    <div className="example-options" aria-label="选择示例位置">{examples.map(example =>
      <button type="button" key={example.position} aria-pressed={position === example.position}
        onClick={() => setPosition(example.position)}>{example.label}</button>)}</div>
    <p>p = {number(position)}，可见位置为 0 至 {number(position)}。每块 128 个位置，每组最多选 16 块。</p>
    <figure><figcaption>当前逻辑块 {number(block)} · 位置 {number(block * 128)}–{number(block * 128 + 127)}</figcaption>
      <div className="block-strip" aria-hidden="true"><i style={{ width: currentTokens / 128 * 100 + "%" }} /></div>
      <p>已可见 {currentTokens} 个 · 后续 {128 - currentTokens} 个</p></figure>
    <table><thead><tr><th>本轮计算</th><th>稠密 GQA</th><th>MSA</th></tr></thead><tbody>
      <tr><th>每个主头读取的位置</th><td>{number(visible)}</td><td>{number(selected)}</td></tr>
      <tr><th>64 个主头的 QK 点积</th><td>{number(64 * visible)}</td><td>{number(64 * selected)}</td></tr>
      <tr><th>4 个索引头的点积</th><td>0</td><td>{number(4 * visible)}</td></tr>
    </tbody></table>
    <p>本组主注意力使用 {historyBlocks} 个完整历史块和当前块的 {currentTokens} 个位置，共 {number(selected)} 项。每个主头也分别对相同数目的 V 加权；不同组可以选中不同历史块。</p>
  </section>;
}

const contextNodes = new Set(["s-idxscore", "s-topk", "s-qk", "s-mask"]);

export function ChineseGuide({ node }: { node: OpNode }) {
  const [title, ...paragraphs] = guideText[node.id];
  return <article className="flash-guide">
    <section><h3>{title}</h3>{paragraphs.map(p => <p key={p}>{p}</p>)}</section>
    {contextNodes.has(node.id) && <ContextExample />}
    <section><h3>本节点的数据流</h3><dl>
      <dt>输入 · {node.input}</dt><dd><code>{node.inputShape}</code></dd>
      <dt>输出 · {node.output}</dt><dd><code>{node.outputShape}</code></dd>
    </dl></section>
    <div className="guide-sources"><a href={pinSource(node.sourceUrl)} target="_blank" rel="noreferrer">查看本节点实现依据 ↗</a>
      <a href={CHECKPOINT_URL} target="_blank" rel="noreferrer">对照 M3.1 配置 ↗</a></div>
  </article>;
}
