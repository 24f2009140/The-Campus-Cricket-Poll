export function StadiumBackground() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 -z-10 overflow-hidden bg-stadium-black"
    >
      {/* Subtle pitch turf stripes */}
      <div className="absolute inset-0 pitch-stripes opacity-90" />

      {/* Left & right stadium floodlight cones */}
      <div className="absolute inset-0 floodlight-left" />
      <div className="absolute inset-0 floodlight-right" />

      {/* Lower boundary turf glow */}
      <div
        className="absolute bottom-[-18%] left-1/2 h-[42vh] w-[140vw] -translate-x-1/2 rounded-[50%]"
        style={{
          background:
            'radial-gradient(ellipse at center, rgba(22, 163, 74, 0.14) 0%, rgba(10, 13, 10, 0) 68%)',
        }}
      />

      {/* Center pitch crease geometry */}
      <svg
        viewBox="0 0 1200 700"
        className="absolute bottom-0 left-1/2 h-[48vh] w-[110vw] max-w-[1400px] -translate-x-1/2 opacity-[0.06]"
        fill="none"
        preserveAspectRatio="xMidYMax slice"
      >
        <ellipse cx="600" cy="640" rx="540" ry="210" stroke="#4ADE80" strokeWidth="2" />
        <ellipse
          cx="600"
          cy="640"
          rx="320"
          ry="120"
          stroke="#4ADE80"
          strokeWidth="1.5"
          strokeDasharray="10 10"
        />
        <rect x="560" y="510" width="80" height="190" stroke="#4ADE80" strokeWidth="1.5" />
      </svg>

      {/* Vignette edge darkening */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(circle at 50% 35%, transparent 40%, rgba(5, 7, 5, 0.85) 100%)',
        }}
      />
    </div>
  );
}
