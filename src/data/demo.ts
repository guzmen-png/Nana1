export type PhotoSource = number | { uri: string };

export type DemoPhoto = {
  id: string;
  takenOn: string;
  title: string;
  source: PhotoSource;
  width: number;
  height: number;
};

export const DEMO_PHOTOS: DemoPhoto[] = [
  { id: "demo-1003a", takenOn: "2026-10-03", title: "아침 창가", source: require("../../assets/demo/1003a.png"), width: 360, height: 270 },
  { id: "demo-1003b", takenOn: "2026-10-03", title: "노을", source: require("../../assets/demo/1003b.png"), width: 360, height: 270 },
  { id: "demo-1012", takenOn: "2026-10-12", title: "공원", source: require("../../assets/demo/1012.png"), width: 360, height: 270 },
  { id: "demo-1018", takenOn: "2026-10-18", title: "카페", source: require("../../assets/demo/1018.png"), width: 360, height: 270 },
  { id: "demo-1031", takenOn: "2026-10-31", title: "밤거리", source: require("../../assets/demo/1031.png"), width: 360, height: 270 },
  { id: "demo-1107", takenOn: "2026-11-07", title: "한강", source: require("../../assets/demo/1107.png"), width: 360, height: 270 },
  { id: "demo-1108", takenOn: "2026-11-08", title: "다리", source: require("../../assets/demo/1108.png"), width: 360, height: 270 },
  { id: "demo-1109", takenOn: "2026-11-09", title: "피크닉", source: require("../../assets/demo/1109.png"), width: 360, height: 270 },
  { id: "demo-1115", takenOn: "2026-11-15", title: "비 오는 골목", source: require("../../assets/demo/1115.png"), width: 360, height: 270 },
  { id: "demo-1122", takenOn: "2026-11-22", title: "시장", source: require("../../assets/demo/1122.png"), width: 360, height: 270 },
  { id: "demo-1129a", takenOn: "2026-11-29", title: "밤의 불빛", source: require("../../assets/demo/1129a.png"), width: 360, height: 270 },
  { id: "demo-1129b", takenOn: "2026-11-29", title: "식탁", source: require("../../assets/demo/1129b.png"), width: 360, height: 270 },
  { id: "demo-1201", takenOn: "2026-12-01", title: "포장", source: require("../../assets/demo/1201.png"), width: 360, height: 270 },
];
