// KeyConfigurator.js - HID通信とプロトコル実装

export class KeyConfigurator {
    constructor() {
        this.device = null;
        this.reportId = 0;
    }

    async connect() {
        const devices = await navigator.hid.requestDevice({
            filters: [{ vendorId: 0x1189, productId: 0x8890 }]
        });

        if (devices.length === 0) {
            throw new Error('error.noDeviceSelected');
        }

        this.device = devices[0];
        await this.device.open();

        // ReportID試行
        const reportIds = [3, 0, 2];
        for (const reportId of reportIds) {
            try {
                await this.sendCommand(reportId, [0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00]);
                this.reportId = reportId;
                return { 
                    success: true, 
                    deviceName: this.device.productName,
                    reportId 
                };
            } catch (error) {
                console.error(error);
                continue;
            }
        }
        
        throw new Error('error.allReportIdsFailed');
    }

    async disconnect() {
        if (this.device) {
            await this.device.close();
            this.device = null;
        }
    }

    async sendCommand(reportId, data) {
        if (!this.device) {
            throw new Error('error.deviceNotConnected');
        }

        const buffer = new Uint8Array(8);
        for (let i = 0; i < Math.min(data.length, 8); i++) {
            buffer[i] = data[i];
        }

        await this.device.sendReport(reportId, buffer);
    }

    async setLayerIfNeeded(layer) {
        if (this.reportId !== 0) {
            const layerNum = layer === 0 ? 1 : layer;
            await this.sendCommand(this.reportId, [0xA1, layerNum, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00]);
        }
    }

    async setSingleKey(keyNum, layer, modifier, keyCode) {
        await this.setLayerIfNeeded(layer);

        let keyType = 0x01;
        if (this.reportId !== 0) {
            keyType = (layer << 4) | 0x01;
        }

        // インデックス0: 修飾キーのみ
        await this.sendCommand(this.reportId, [
            keyNum, keyType, 1, 0, modifier, 0x00, 0x00, 0x00
        ]);
        
        // インデックス1: 修飾キー + キーコード
        await this.sendCommand(this.reportId, [
            keyNum, keyType, 1, 1, modifier, keyCode, 0x00, 0x00
        ]);
    }

    async setKeystroke(keyNum, layer, keystrokes) {
        if (keystrokes.length === 0 || keystrokes.length > 6) {
            throw new Error('error.invalidKeystrokeCount');
        }

        await this.setLayerIfNeeded(layer);

        let keyType = 0x01;
        if (this.reportId !== 0) {
            keyType = (layer << 4) | 0x01;
        }

        // インデックス0: 最初のキーの修飾キーのみ
        await this.sendCommand(this.reportId, [
            keyNum, keyType, keystrokes.length, 0, 
            keystrokes[0].modifier, 0x00, 0x00, 0x00
        ]);

        // インデックス1以降: 各キーストローク
        for (let i = 0; i < keystrokes.length; i++) {
            const { modifier, keycode } = keystrokes[i];
            await this.sendCommand(this.reportId, [
                keyNum, keyType, keystrokes.length, i + 1,
                modifier, keycode, 0x00, 0x00
            ]);
        }
    }

    async setMediaKey(keyNum, layer, code1, code2) {
        await this.setLayerIfNeeded(layer);

        let keyType = 0x02;
        if (this.reportId !== 0) {
            keyType = (layer << 4) | 0x02;
        }

        await this.sendCommand(this.reportId, [
            keyNum, keyType, code1, code2, 0x00, 0x00, 0x00, 0x00
        ]);
    }

    async setMouseKey(keyNum, layer, button, wheel, modifier) {
        await this.setLayerIfNeeded(layer);

        let keyType = 0x03;
        if (this.reportId !== 0) {
            keyType = (layer << 4) | 0x03;
        }

        await this.sendCommand(this.reportId, [
            keyNum, keyType, button, 0x00, 0x00, 0x00, wheel, modifier
        ]);
    }

    async writeFlash() {
        await this.sendCommand(this.reportId, [
            0xAA, 0xAA, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00
        ]);
    }

    async setLED(mode) {
        // mode: 0=Off, 1=Pattern1, 2=Pattern2
        if (mode < 0 || mode > 2) {
            throw new Error('error.invalidLedMode');
        }

        // レイヤー切り替え（Layer 1）
        await this.sendCommand(this.reportId, [
            0xA1, 0x01, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00
        ]);

        // LED設定
        await this.sendCommand(this.reportId, [
            0xB0, 0x18, mode, 0x00, 0x00, 0x00, 0x00, 0x00
        ]);

        // LEDフラッシュ書き込み
        await this.sendCommand(this.reportId, [
            0xAA, 0xA1, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00
        ]);
    }

    isConnected() {
        return this.device !== null;
    }

    getReportId() {
        return this.reportId;
    }
}

// HID Usage Codes
export const KEY_CODES = {
    'A': 0x04, 'B': 0x05, 'C': 0x06, 'D': 0x07, 'E': 0x08, 'F': 0x09,
    'G': 0x0A, 'H': 0x0B, 'I': 0x0C, 'J': 0x0D, 'K': 0x0E, 'L': 0x0F,
    'M': 0x10, 'N': 0x11, 'O': 0x12, 'P': 0x13, 'Q': 0x14, 'R': 0x15,
    'S': 0x16, 'T': 0x17, 'U': 0x18, 'V': 0x19, 'W': 0x1A, 'X': 0x1B,
    'Y': 0x1C, 'Z': 0x1D, '1': 0x1E, '2': 0x1F, '3': 0x20, '4': 0x21,
    '5': 0x22, '6': 0x23, '7': 0x24, '8': 0x25, '9': 0x26, '0': 0x27,
    'Enter': 0x28, 'Escape': 0x29, 'Backspace': 0x2A, 'Tab': 0x2B,
    'Space': 0x2C, '-': 0x2D, '=': 0x2E, '[': 0x2F, ']': 0x30,
    '\\': 0x31, ';': 0x33, "'": 0x34, '`': 0x35, ',': 0x36, '.': 0x37,
    '/': 0x38, 'F1': 0x3A, 'F2': 0x3B, 'F3': 0x3C, 'F4': 0x3D,
    'F5': 0x3E, 'F6': 0x3F, 'F7': 0x40, 'F8': 0x41, 'F9': 0x42,
    'F10': 0x43, 'F11': 0x44, 'F12': 0x45, 'Delete': 0x4C,
    'Right': 0x4F, 'Left': 0x50, 'Down': 0x51, 'Up': 0x52
};

export const MEDIA_CODES = {
    'Play/Pause': [0xCD, 0x00],
    'Next': [0xB5, 0x00],
    'Previous': [0xB6, 0x00],
    'Stop': [0xB7, 0x00],
    'Volume Up': [0xE9, 0x00],
    'Volume Down': [0xEA, 0x00],
    'Mute': [0xE2, 0x00]
};

export const MOUSE_BUTTONS = {
    'left': 0x01,
    'right': 0x02,
    'middle': 0x04
};

export const MOUSE_WHEEL = {
    'up': 0x01,
    'down': 0xFF
};
