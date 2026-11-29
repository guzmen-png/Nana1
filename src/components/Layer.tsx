import { type ReactNode } from "react";
import { createPortal } from "react-dom";
import { Modal, Platform, View } from "react-native";

export function Layer({
  visible,
  onClose,
  children,
}: {
  visible: boolean;
  onClose: () => void;
  children: ReactNode;
}) {
  if (!visible) return null;
  if (Platform.OS !== "web") {
    return (
      <Modal visible transparent animationType="fade" onRequestClose={onClose}>
        {children}
      </Modal>
    );
  }
  return createPortal(
    <View
      style={{
        position: "fixed" as "absolute",
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        zIndex: 1000,
      }}
    >
      {children}
    </View>,
    document.body,
  );
}
