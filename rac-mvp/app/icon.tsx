import { ImageResponse } from "next/og";

export const size = {
  width: 32,
  height: 32
};

export const contentType = "image/png";

export default function Icon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "#efe7d8",
          border: "2px solid #181513"
        }}
      >
        <div
          style={{
            width: 20,
            height: 20,
            display: "flex",
            flexWrap: "wrap",
            gap: 2
          }}
        >
          {[0, 1, 2, 3, 4, 5, 6, 7, 8].map((cell) => (
            <div
              key={cell}
              style={{
                width: 5,
                height: 5,
                border: "1px solid #181513",
                background: [0, 2, 4, 6, 8].includes(cell) ? "#c4a34c" : "#fff8e3"
              }}
            />
          ))}
        </div>
      </div>
    ),
    size
  );
}
