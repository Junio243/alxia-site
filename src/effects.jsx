import { createRoot } from "react-dom/client";
import { useState, useSyncExternalStore } from "react";
import { useReducedMotion, MotionConfig } from "motion/react";
import { BorderBeam } from "border-beam";
import { CardContainer } from "./Card";
import { Highlight } from "./Highlight";
import { AgentSuggestCardStack } from "./Stack";
import { TextEffect } from "./TextEffect";
import Aurora from "./Aurora";
import { cases } from "./app.js";

function subscribe(handler) {
  window.addEventListener("motionchange", handler);
  return () => window.removeEventListener("motionchange", handler);
}
function useMotionOff() {
  const paused = useSyncExternalStore(subscribe, () =>
    document.documentElement.classList.contains("paused"),
  );
  return useReducedMotion() || paused;
}
function Sky() {
  const reduced = useMotionOff();
  return reduced ? null : (
    <Aurora
      lightMode
      colorStops={["#279eff", "#4d74ff", "#be83ff", "#ff938b"]}
      speed={0.22}
      amplitude={0.9}
      height={0.43}
      blend={0.64}
      glow={0.5}
      dpr={0.7}
      intro={false}
      direction="bottom"
    />
  );
}
function Bot({ src }) {
  const img = <img src={src} width="800" height="750" alt="" />;
  return useMotionOff() ? (
    img
  ) : (
    <CardContainer className="tilt">{img}</CardContainer>
  );
}
function Examples() {
  const [index, setIndex] = useState(0);
  const reduced = useMotionOff();
  const item = cases[index];
  const preview = (
    <div className="stackBox">
      <AgentSuggestCardStack
        headerTitle={item[0]}
        headerBadge="IA"
        badgeColor="#06c"
        logoIcon={<image href="mark.svg" width="16" height="16" />}
        suggestions={item.slice(3, 5).map((title, i) => ({
          id: String(i),
          title,
          progress: i ? 40 : 85,
          status: "success",
        }))}
        commitButtonText="Simulação"
        successColor="#3484f9"
      />
    </div>
  );
  return (
    <MotionConfig reducedMotion="user">
      <div className="row tabs">
        <Highlight
          value={String(index)}
          className="pill"
          transition={reduced ? { duration: 0 } : undefined}
        >
          {cases.map(([name], i) => (
            <button
              key={name}
              data-value={String(i)}
              aria-pressed={i === index}
              onClick={() => setIndex(i)}
            >
              {name}
            </button>
          ))}
        </Highlight>
      </div>
      <div className="cols">
        <article aria-live="polite">
          <b>Antes</b>
          <p>{item[6]}</p>
          <b>Com a Nubi</b>
          {reduced ? (
            <p>{item.slice(3, 6).join(" → ")}</p>
          ) : (
            <TextEffect key={index} preset="fade-in-blur" speedReveal={2}>
              {item.slice(3, 6).join(" → ")}
            </TextEffect>
          )}
          <a
            href="#play"
            onClick={() =>
              document.querySelector("#samples").children[index].click()
            }
          >
            Montar essa equipe →
          </a>
        </article>
        <div className="stack">
          {reduced ? preview : <BorderBeam>{preview}</BorderBeam>}
        </div>
      </div>
    </MotionConfig>
  );
}
createRoot(document.getElementById("aurora")).render(<Sky />);
document
  .querySelectorAll(".bot")
  .forEach((node) => createRoot(node).render(<Bot src={node.dataset.src} />));
createRoot(document.getElementById("examples")).render(<Examples />);
