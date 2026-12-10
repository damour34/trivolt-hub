const HUB = { x: 220, y: 200 };

const SATELLITES = [
  { label: "NET", x: 220, y: 60 },
  { label: "CLOUD", x: 341, y: 130 },
  { label: "DEV", x: 341, y: 270 },
  { label: "SEC", x: 220, y: 340 },
  { label: "DATA", x: 99, y: 270 },
  { label: "LINUX", x: 99, y: 130 },
];

const ICONS = {
  code: (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M8 7l-5 5 5 5M16 7l5 5-5 5M14 4l-4 16" />
    </svg>
  ),
  network: (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="12" cy="5" r="2.2" />
      <circle cx="5" cy="19" r="2.2" />
      <circle cx="19" cy="19" r="2.2" />
      <path d="M12 7.2 5.6 16.9M12 7.2l6.4 9.7M7.2 19h9.6" />
    </svg>
  ),
  chip: (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <rect x="6" y="6" width="12" height="12" rx="1.5" />
      <path d="M9 2v4M15 2v4M9 18v4M15 18v4M2 9h4M2 15h4M18 9h4M18 15h4" />
    </svg>
  ),
};

const FLOAT_CARDS = [
  { cls: "fc-1", icon: "code", title: "Software", sub: "WEB • APIS • DATABASES" },
  { cls: "fc-2", icon: "network", title: "Networking", sub: "ROUTING • SECURITY" },
  { cls: "fc-3", icon: "chip", title: "Systems", sub: "LINUX • HARDWARE" },
];

export default function HeroVisual() {
  return (
    <div className="hero-visual hero-anim">
      <div className="hero-stage">
        <svg
          viewBox="0 0 440 400"
          role="img"
          aria-label="Animated network connecting TRIVOLT HUB with networking, cloud, development, security, data and Linux"
        >
          <polygon
            className="net-ring"
            points={SATELLITES.map((s) => `${s.x},${s.y}`).join(" ")}
          />

          {SATELLITES.map((s) => (
            <line
              key={`link-${s.label}`}
              className="net-link"
              x1={HUB.x}
              y1={HUB.y}
              x2={s.x}
              y2={s.y}
            />
          ))}

          {SATELLITES.map((s) => (
            <line
              key={`flow-${s.label}`}
              className="net-flow"
              x1={HUB.x}
              y1={HUB.y}
              x2={s.x}
              y2={s.y}
            />
          ))}

          {SATELLITES.map((s, i) => (
            <circle key={`packet-${s.label}`} r="3" className="packet">
              <animateMotion
                dur={`${2.6 + i * 0.4}s`}
                begin={`${i * 0.5}s`}
                repeatCount="indefinite"
                path={`M${HUB.x} ${HUB.y} L${s.x} ${s.y}`}
              />
            </circle>
          ))}

          <circle className="net-hub-ring" cx={HUB.x} cy={HUB.y} r="26" />
          <circle className="net-hub-core" cx={HUB.x} cy={HUB.y} r="26" />
          <text className="net-hub-label" x={HUB.x} y={HUB.y + 3}>
            TRIVOLT
          </text>

          {SATELLITES.map((s, i) => (
            <g key={s.label} transform={`translate(${s.x} ${s.y})`}>
              <g className="net-node" style={{ animationDelay: `${-i * 0.9}s` }}>
                <circle r="24" />
                <text y="3">{s.label}</text>
              </g>
            </g>
          ))}
        </svg>
      </div>

      {FLOAT_CARDS.map((card, i) => (
        <div
          key={card.title}
          className={`float-card ${card.cls}`}
          style={{ animationDelay: `${-i * 1.7}s` }}
        >
          <span className="float-avatar">{ICONS[card.icon]}</span>
          <div>
            <strong>{card.title}</strong>
            <small>{card.sub}</small>
          </div>
        </div>
      ))}

      <div className="hero-terminal" aria-hidden="true">
        <div className="term-bar">
          <span></span>
          <span></span>
          <span></span>
        </div>

        <div className="term-body">
          <div className="term-line" style={{ animationDelay: "0s" }}>
            <b>$</b> ssh learner@trivolt-hub
          </div>
          <div className="term-line" style={{ animationDelay: "1.2s" }}>
            connected · track: networking
          </div>
          <div className="term-line" style={{ animationDelay: "2.4s" }}>
            <b>&gt;</b> ping gateway ... <em>ok</em>
          </div>
          <div className="term-line" style={{ animationDelay: "3.6s" }}>
            <b>&gt;</b> deploying first project <span className="term-cursor"></span>
          </div>
        </div>
      </div>
    </div>
  );
}