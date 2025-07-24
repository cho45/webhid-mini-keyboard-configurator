# WebHID MINI Keyboard Configurator

![Screenshot](docs/screenshot.png)

A web-based configuration tool for MINI keyboards using the WebHID API. Configure key mappings, media keys, mouse buttons, and LED patterns directly from your browser.

## Device

![MINI Keyboard](docs/device.webp)

This configurator is designed for MINI keyboards with 3 buttons and a rotary encoder (left/press/right).

## Features

- 🌐 Web-based - no software installation required
- 🎹 Configure 6 keys (3 buttons + 3 knob actions)
- ⌨️ Key mapping with macro support (up to 6 keystrokes)
- 🎵 Media key configuration
- 🖱️ Mouse button and wheel configuration
- 💡 LED pattern control
- 🌍 Multilingual support (English/日本語)

## Browser Compatibility & WebHID Limitations

### ⚠️ Important WebHID Restrictions

The WebHID API has platform-specific limitations when writing to keyboard devices:

- **Chrome**: May block HID write operations to keyboard devices due to security restrictions
  - This restriction can be inconsistent - sometimes it works, sometimes it doesn't
  - Chrome may suddenly stop working even if it worked previously
- **Edge**: Generally more permissive with HID write operations
- **Firefox/Safari**: Not supported (no WebHID API)

### Security Context Requirements

- Must be served over HTTPS or localhost
- User must explicitly grant permission via device picker

## Usage

1. Open the configurator in Microsoft Edge or Chrome
2. Click "Connect Device" and select your MINI keyboard
3. Select a key to configure
4. Choose configuration type:
   - **Key Input**: Record single keys or macros
   - **Media Key**: Play/Pause, Volume, etc.
   - **Mouse**: Clicks and wheel actions
5. Click "Write Configuration" to save to device
6. Configure LED patterns as needed

## Running Locally

```bash
npx serve
```

## Technical Details

### Supported Device

- Vendor ID: `0x1189`
- Product ID: `0x8890`
- Report IDs: 3, 0, 2 (auto-detected)

### Protocol

The device uses a custom 8-byte HID protocol:
- Byte 0: Key number (1-3, 13-15)
- Byte 1: Key type (0x01=key, 0x02=media, 0x03=mouse)
- Remaining bytes: Configuration data

### Limitations

- Maximum 6 keystrokes per macro
- Modifier keys (Ctrl/Shift/Alt/Win) only work on the first keystroke in macros
- 3 configurable LED patterns

## Development

This is a static web application built with:
- Vue 3 for reactive UI
- Vue-i18n for internationalization
- WebHID API for device communication
- No build process required

## Troubleshooting

### "Device not found"
- Ensure your keyboard is connected
- Try unplugging and reconnecting the device
- Check if the device appears in your system's device manager

### "Failed to write configuration"
- **Try using Microsoft Edge instead of Chrome**
- Ensure you're on http://localhost or HTTPS
- Try reconnecting the device
- Some Chrome versions may block HID writes to keyboards

### "WebHID API not supported"
- Use Chrome or Edge browser
- Ensure you're accessing via HTTPS or localhost
- WebHID is not available in Firefox or Safari

## License

MIT
