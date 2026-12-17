import React from 'react';
import { View, StyleSheet } from 'react-native';
import BottomSheet from './BottomSheet';
import Button from './Button';
import { Title, Body } from './Typography';
import { SPACING } from '../tokens/spacing';
import { FONT_WEIGHTS } from '../tokens/typography';
import { useAnchorStore } from '../../store/useAnchorStore';

export default function PopupSheet({ theme }) {
  const popup = useAnchorStore((state) => state.popup);
  const hidePopup = useAnchorStore((state) => state.hidePopup);

  if (!popup) return null;

  return (
    <BottomSheet visible={popup.visible} onClose={hidePopup} theme={theme}>
      <Title color={theme.text} style={styles.title}>
        {popup.title}
      </Title>

      {!!popup.message && (
        <Body color={theme.textSecondary} style={styles.message}>
          {popup.message}
        </Body>
      )}

      <View style={styles.actions}>
        {popup.actions && popup.actions.length > 0 ? (
          popup.actions.map((action, index) => (
            <Button
              key={index}
              title={action.text}
              onPress={() => {
                hidePopup();
                if (action.onPress) action.onPress();
              }}
              variant={
                action.style === 'destructive'
                  ? 'danger'
                  : action.style === 'cancel'
                  ? 'surface'
                  : 'primary'
              }
              theme={theme}
              style={{ flex: 1 }}
            />
          ))
        ) : (
          <Button
            title="OK"
            onPress={hidePopup}
            variant="primary"
            theme={theme}
            style={{ flex: 1 }}
          />
        )}
      </View>
    </BottomSheet>
  );
}

const styles = StyleSheet.create({
  title: {
    fontSize: 20,
    lineHeight: 26,
    fontWeight: FONT_WEIGHTS.bold,
    letterSpacing: -0.4,
    marginBottom: 10,
  },
  message: {
    fontSize: 15,
    lineHeight: 22,
    marginBottom: 26,
  },
  actions: {
    flexDirection: 'row',
    gap: SPACING.md,
    marginTop: SPACING.sm,
    marginBottom: SPACING.lg,
  },
});
