// What each installed @rific package exports, for the API section of its demo: every component, hook, function and constant, in the words
// of its README. packageApi.test.ts checks this against what's really installed, so an export added or dropped by an update shows up there.

export interface ApiItem {
  /** One name, or a few that go together, with commas between */
  names: string
  text: string
}

export interface ApiGroup {
  title: string
  /** Where they're imported from, when it isn't the package itself */
  entry?: string
  items: readonly ApiItem[]
}

export const PACKAGE_API = {
  'auto-paper': [
    {
      title: 'Theme',
      items: [
        { names: 'Provider', text: 'Makes the theme from one color, or three, and keeps the settings behind it.' },
        { names: 'useAutoPaperTheme, useThemeSettings', text: 'The theme with its extra colors, and the settings to read and change.' },
        { names: 'useThemeBridgeProps', text: "Turns your store's theme state into the Provider's props." },
        { names: 'useComputedTheme', text: 'The theme alone, for a Provider of your own.' },
        { names: 'usePaletteTone, readableTone, createChalkboardTone, getChalkboardColor', text: 'Colors drawn another way, so they read as text or like chalk on a board, while the pick itself stays as it was.' },
        { names: 'useBlur, usePaperDefaults', text: 'Whether to blur, and the defaults the Provider gives each component.' }
      ]
    },
    {
      title: 'Components',
      items: [
        { names: 'Appbar, BottomNavigation, Button, Chip, FAB, IconButton, TextInput', text: "Paper's, with your defaults and variants for success, warning and danger." },
        { names: 'Dialog, Menu', text: "Paper's, over a blur. A Dialog fades in, or slides up from the bottom with animation='slide'." },
        { names: 'BlurView', text: 'A frosted surface, or a solid one where there is no blur.' }
      ]
    },
    {
      title: 'Pickers',
      items: [
        { names: 'AutoAppearancePicker, AutoPalettePicker', text: "The app's own appearance and colors, with nothing to wire up." },
        { names: 'AppearancePicker, PalettePicker, ColorPicker, HarmonyPicker', text: 'The same for a value of your own.' }
      ]
    },
    {
      title: 'Colors',
      items: [
        { names: 'getTriadicPalette, getThirdColor, resolveSeedColor', text: 'Three colors from one, a third from two, and the one a palette came from.' },
        { names: 'getColorRoles, SEMANTIC_BASE_COLORS', text: 'A color with its container and the text for each, and the ones success, warning and danger start from.' },
        { names: 'getContrastColor, getTintTextColor, getReadableColor, getContrastRatio', text: 'Text that reads on a color or on a tint, the nearest shade of a color that does, and how well one reads on another.' },
        { names: 'getTonalColor, getBlendedColor', text: 'A color at another lightness, or laid over another.' },
        { names: 'isDarkColor, isGrayColor, getLuminance', text: 'Whether it is dark, whether it has too little color to have a hue, and how bright it is.' },
        { names: 'getHex, getRgb, getOklch, getOklchHex', text: 'The same color written another way.' },
        { names: 'defaultColors', text: 'The colors the pickers offer.' }
      ]
    },
    {
      title: 'Store',
      items: [
        { names: 'themeReducer, themeActions, createThemeReducer', text: 'The settings as a Redux slice, or one that starts from your color.' },
        { names: 'selectThemeAppearance, selectThemeBlur, selectThemeColor, selectThemeHarmony', text: 'One setting each.' },
        { names: 'ThemeSettingsContext, defaultThemeSettings', text: 'The context behind useThemeSettings, and what it starts from.' }
      ]
    },
    {
      title: 'What the Provider Was Given',
      items: [{ names: 'useBlurModule, useReanimatedModule, useNavBarContext', text: "Expo's blur, Reanimated and Android's navigation bar, for a component of your own." }]
    }
  ],
  core: [
    {
      title: 'Settings',
      items: [
        { names: 'createSettingsContext, createSettingHook', text: 'Settings any component can read and change, and a hook for just one of them.' },
        { names: 'createSettingsSlice', text: 'The same as a Redux slice.' },
        { names: 'createModuleConfig', text: 'Setup given once, such as a package that is optional.' }
      ]
    },
    {
      title: 'Navigation',
      items: [
        { names: 'safeBack', text: 'Back, or Home when there is nothing to go back to.' },
        { names: 'configureNavigation, getNavigationConfig', text: 'The router it uses and where Home is, set once and read back.' },
        { names: 'useBackButton', text: "Android's back button or gesture, while a component is on the screen." }
      ]
    },
    {
      title: 'Keep Awake',
      items: [
        { names: 'KeepAwakeProvider, useKeepAwake', text: 'Keeps the screen on while something is happening, if the setting is on.' },
        { names: 'useKeepAwakeSettings, KeepAwakeSettingsContext, defaultKeepAwakeSettings', text: 'The setting, the context behind it, and what it starts from.' },
        { names: 'keepAwakeReducer, keepAwakeActions', text: 'The setting as a Redux slice.' },
        { names: 'useExpoKeepAwake', text: "Expo's module, when the provider was given it." }
      ]
    },
    {
      title: 'Device and Window',
      items: [
        { names: 'useIsTouchPrimaryDevice, setTouchPrimaryDevice', text: 'A phone or tablet, or a computer. The second is for native code that knows better.' },
        { names: 'useSettledWindowDimensions, useSettledLayout', text: 'The size of the window or of a view, right from the start on the web.' }
      ]
    },
    {
      title: 'Small Helpers',
      items: [
        { names: 'clamp, commaString, isRecord', text: 'A number kept between two others, a number with commas, and whether a value is an object with fields.' },
        { names: 'useWorkletCallback, callWorkletCallback', text: 'Calls back to the JS thread from a worklet, and does nothing once the component is gone.' },
        { names: 'errorMiddleware', text: 'Redux: keeps an action that failed away from the reducers.' }
      ]
    }
  ],
  dialogs: [
    {
      title: 'Dialogs and Pages',
      items: [
        { names: 'ConfirmDialog', text: 'A question with one button or two, red when it deletes something.' },
        { names: 'Page', text: 'A whole page with a back arrow or an X, tabs and Reset.' },
        { names: 'ScreenFrame', text: 'The frame and centered column of a page, for one of your own.' }
      ]
    },
    {
      title: 'Settings',
      entry: '@rific/dialogs/settings',
      items: [
        { names: 'SettingsPage', text: 'Appearance, sound, haptics, links and updates, with room for sections of your own.' },
        { names: 'SettingsRow', text: 'A row that opens something.' },
        { names: 'SettingIcon', text: 'The badge at the front of a row. Imported from @rific/dialogs.' }
      ]
    },
    {
      title: 'A Card of Your Own',
      items: [
        { names: 'OverlayBackdrop, OverlayCard, DialogHeader', text: 'The dimmed screen, the card and its header.' },
        { names: 'SecondaryButton', text: 'The quieter button of the two.' },
        { names: 'overlayStyles, overlayActionStyles, useOverlayCardColors', text: 'The layout of the card and of its buttons, and its colors.' },
        { names: 'useCompactDialog, isCompactDialogHeight, COMPACT_DIALOG_HEIGHT', text: 'Whether there is little height to work with, as on a phone held sideways.' }
      ]
    },
    {
      title: 'Your Own Look',
      items: [
        { names: 'DialogHeaderStyleProvider, useDialogHeaderStyle', text: 'Every header: loud or quiet, and the type of its title.' },
        { names: 'DialogSurfaceProvider, useDialogSurface', text: 'What a card is made of.' },
        { names: 'LetteringProvider, useLettering', text: 'Your own drawn titles.' },
        { names: 'DialogAccentProvider, useDialogAccent, accentHeaderProps', text: 'The main button in the color that was picked, where the theme draws it another way.' }
      ]
    },
    {
      title: 'Menus on a Page',
      items: [
        { names: 'useHoldScroll', text: 'Keeps the page still while a menu is open on it.' },
        { names: 'ScrollHoldProvider, useScrollHold', text: 'The same for a scrolling page of your own.' }
      ]
    }
  ],
  drawer: [
    {
      title: 'All of It',
      items: [
        { names: 'createDrawer', text: 'A drawer for one edge: its provider, and the hook that opens and closes it.' },
        { names: 'combineDrawerProviders', text: 'A few drawers in one provider, first outermost.' },
        { names: 'DrawerProvider, configureDrawer, getDrawerConfig', text: 'Gives every drawer auto-paper for its blur, as a component or a call, and reads it back.' },
        { names: 'Drawer, DrawerEdgeSwipe', text: 'The panel and the swipe that opens it, for state of your own.' },
        { names: 'useDrawerSize', text: "A drawer's real size, once it's fitted to the window." }
      ]
    }
  ],
  'feedback-press': [
    {
      title: 'Buttons and Controls',
      items: [
        { names: 'Button, IconButton, FAB, Chip, Card, Checkbox, Switch, SegmentedButtons, TouchableRipple, AppbarAction, AppbarBackAction', text: "Paper's, each with a tick you can feel and a sound." },
        { names: 'Pressable, TouchableOpacity, TouchableHighlight', text: "React Native's, with the same." },
        { names: 'SettingsSection, SettingsToggle', text: 'A titled group of settings, and a row with a switch.' }
      ]
    },
    {
      title: 'Setup and Settings',
      items: [
        { names: 'FeedbackPressProvider, useFeedbackBridgeProps', text: 'Holds the settings and the sounds, and turns your store into its props.' },
        { names: 'useHapticSettings, useSoundSettings, useMusicSettings', text: 'Each setting, to read and change.' },
        { names: 'hapticReducer, hapticActions, soundReducer, soundActions, musicReducer, musicActions', text: 'The same as Redux slices.' },
        { names: 'defaultHapticSettings, defaultSoundSettings, defaultMusicSettings', text: 'What each starts from.' },
        { names: 'HapticSettingsContext, SoundSettingsContext, MusicSettingsContext, SoundContext', text: 'The contexts behind them, for a test.' }
      ]
    },
    {
      title: 'For Your Own Buttons',
      items: [
        { names: 'withFeedback, useFeedbackHandlers, PRESS_WIRING', text: 'Gives any component the same tick and sound, as a wrapper or a hook, and which press makes which.' },
        { names: 'useHoldToRepeat, useHoldToRepeatByKey', text: 'Repeats while held, for one button or a row of them.' },
        { names: 'useVibration', text: 'Haptics on their own, off when the setting is off.' },
        { names: 'useFeedbackPressPaper', text: 'Paper, when the provider was given it.' }
      ]
    },
    {
      title: 'Sound',
      entry: '@rific/feedback-press/audio',
      items: [
        { names: 'useAudioPool, useGatedAudioPool', text: 'A short sound that can play over itself. The second goes quiet when Sound is off.' },
        { names: 'useLoopingAudio, useGatedLoopingAudio', text: 'A sound that keeps going, such as an engine, with its volume and speed up to you.' },
        { names: 'useMusic, MUSIC_FADE_MS', text: 'A music track that follows the Music setting, and how long it takes to fade.' },
        { names: 'MIN_PLAYBACK_RATE, MAX_PLAYBACK_RATE', text: 'The slowest and the fastest a sound can play.' },
        { names: 'LEVEL_MIN_INTERVAL_MS, PAUSE_AFTER_SILENCE_MS', text: 'How often a loop takes a new level, and how long it is silent before it pauses.' }
      ]
    }
  ],
  'focus-chain': [
    {
      title: 'All of It',
      items: [{ names: 'useFocusChain', text: "Gives each field its place in line, so the keyboard's Next goes to the one after it." }]
    }
  ],
  gestures: [
    {
      title: 'Gestures',
      items: [
        { names: 'PinchZoomView, usePinchZoom', text: 'Pinch to zoom and drag to pan, as a view or as a gesture for a view of your own.' },
        { names: 'SwipeToDismiss', text: 'Swipes something away, sideways or off an edge.' }
      ]
    },
    {
      title: 'How They Feel',
      items: [
        { names: 'ZOOM_MIN_SCALE, ZOOM_MAX_SCALE, ZOOM_PAN_MIN_DISTANCE, ZOOM_RESET_MS', text: 'How far a pinch goes, how far a finger moves before it pans, and how long a reset takes.' },
        { names: 'SWIPE_DISMISS_FRACTION, SWIPE_EDGE_DISMISS_FRACTION, SWIPE_EDGE_RESISTANCE', text: 'How far is far enough, sideways and toward the edge, and how much it gives the other way.' },
        { names: 'SWIPE_ACTIVE_OFFSET, SWIPE_FLING_VELOCITY, SWIPE_FLING_MIN_DISTANCE', text: 'When a touch becomes a swipe, and a swipe becomes a flick.' },
        { names: 'SWIPE_VELOCITY_SMOOTHING, SWIPE_VELOCITY_STALE_MS', text: 'How its speed is measured.' },
        { names: 'SWIPE_EXIT_FACTOR, SWIPE_EXIT_MS', text: 'How far it flies out, and for how long.' }
      ]
    }
  ],
  'resizable-input': [
    {
      title: 'All of It',
      items: [
        { names: 'ResizableInput', text: 'A text field that grows with what is typed in it.' },
        { names: 'ResizableInputProvider, configureResizableInput, getResizableInputConfig', text: "The field it's drawn with, such as Paper's, set once as a component or a call, and read back." }
      ]
    }
  ],
  'review-prompt': [
    {
      title: 'All of It',
      items: [{ names: 'createReviewPrompt', text: 'Counts good moments, and asks for a rating after enough of them, a while apart.' }]
    }
  ],
  'scroll-view': [
    {
      title: 'Lists',
      items: [
        { names: 'ScrollView, FlatList, SectionList', text: "React Native's, which keep clear of the header and footer." },
        { names: 'CustomList', text: 'The same for any other list, such as FlashList.' },
        { names: 'PullSearch, RefreshControl', text: 'A search field above the list, and pull to refresh.' }
      ]
    },
    {
      title: 'Header and Footer',
      items: [
        { names: 'ScrollViewProvider', text: 'Goes around a screen that has either, and says whether they hide.' },
        { names: 'ScrollViewHeader, ScrollViewFooter', text: 'Bars that hide as you scroll down and come back as you scroll up.' },
        { names: 'useScrollView, ScrollViewContext', text: 'Where the list is and its progress bar, and the context behind it.' }
      ]
    },
    {
      title: 'A Tab Bar That Hides Too',
      items: [
        { names: 'ScrollViewChromeProvider, useScrollViewChromeStyle', text: 'Moves your own tab bar together with the footer.' },
        { names: 'useScrollViewChromePin, useScrollViewChromeReveal', text: 'Holds it in place, or brings it back.' }
      ]
    },
    {
      title: 'Setup and Settings',
      items: [
        { names: 'ScrollViewSettingsProvider, useScrollViewSettings', text: 'How every list behaves, unless a screen says otherwise.' },
        { names: 'scrollViewReducer, scrollViewActions', text: 'The same as a Redux slice.' },
        { names: 'defaultScrollViewSettings, ScrollViewSettingsContext', text: 'What they start from, and the context behind them.' },
        { names: 'ScrollViewConfigProvider, configureScrollView, getScrollViewConfig', text: "The header's back button, set once as a component or a call, and read back." },
        { names: 'useKeyboardInset', text: 'How tall the keyboard is right now. Always 0 on the web.' }
      ]
    },
    {
      title: 'Fading',
      entry: '@rific/scroll-view/fading',
      items: [
        { names: 'FadingScrollView, SCROLL_FADE_HEIGHT', text: 'Fades its content at the top and bottom when there is more to see, and how tall the fade is.' },
        { names: 'FadingScrollConfigProvider, configureFadingScroll, getFadingScrollConfig', text: 'The masked view it needs on iOS, set once as a component or a call, and read back.' }
      ]
    }
  ],
  'splash-gate': [
    {
      title: 'All of It',
      items: [{ names: 'createGate', text: 'Keeps the splash screen up until everything you name is ready, or until a time you set.' }]
    }
  ],
  toaster: [
    {
      title: 'All of It',
      items: [
        { names: 'ToastProvider, useToast', text: 'Holds the toasts, and shows, updates and dismisses them.' },
        { names: 'Toaster', text: 'Where they appear. A few can have a stack each.' },
        { names: 'HistoryModal', text: 'The toasts that have gone.' },
        { names: 'Toast, LEVEL_COLORS', text: 'One toast, and the color of each level.' },
        { names: 'defaultGenerateId', text: 'How a toast gets its id, for a way of your own that only changes some.' }
      ]
    }
  ],
  updater: [
    {
      title: 'Updates',
      items: [
        { names: 'useUpdater', text: 'Checks for an update, downloads it and restarts into it.' },
        { names: 'setReloadSplash', text: 'Your splash art for the moment it restarts.' }
      ]
    },
    {
      title: 'With Toasts',
      entry: '@rific/updater/toast',
      items: [
        { names: 'UpdateToast', text: 'Updates in the background, then a toast says one is ready.' },
        { names: 'useUpdateErrorToast', text: 'Says a failed check in a toast.' }
      ]
    }
  ]
} satisfies Record<string, readonly ApiGroup[]>

export type PackageWithApi = keyof typeof PACKAGE_API
