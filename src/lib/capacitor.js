// Bridge ke plugin Android bawaan (widget) — dipindah dari src/App.jsx.
import { registerPlugin } from '@capacitor/core';

export const AndroidWidgetBridge = registerPlugin('StoryBookBridge');
