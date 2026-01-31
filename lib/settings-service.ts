import AsyncStorage from '@react-native-async-storage/async-storage';

export interface AppSettings {
  speechRate: number; // 0.5 - 2.0
  volume: number; // 0 - 1
  // تم إزالة خيار اللغة - التطبيق يعمل بالعربية فقط دائماً
  enableHaptics: boolean;
  enableNotifications: boolean;
}

const DEFAULT_SETTINGS: AppSettings = {
  speechRate: 1,
  volume: 1,
  // اللغة مضبوطة على العربية دائماً - لا يمكن تغييرها
  enableHaptics: true,
  enableNotifications: true,
};

class SettingsService {
  private settings: AppSettings = { ...DEFAULT_SETTINGS };
  private storageKey = 'app_settings';
  // اللغة دائماً عربية - ثابتة
  private readonly LANGUAGE = 'ar-SA';

  async initialize() {
    try {
      const stored = await AsyncStorage.getItem(this.storageKey);
      if (stored) {
        const parsed = JSON.parse(stored);
        // إزالة حقل اللغة إذا كان موجوداً في البيانات القديمة
        const { language, ...rest } = parsed;
        this.settings = { ...DEFAULT_SETTINGS, ...rest };
      } else {
        this.settings = { ...DEFAULT_SETTINGS };
      }
    } catch (error) {
      console.error('Error loading settings:', error);
      this.settings = { ...DEFAULT_SETTINGS };
    }
  }

  /**
   * الحصول على الإعدادات الحالية
   */
  getSettings(): AppSettings {
    return { ...this.settings };
  }

  /**
   * الحصول على اللغة الثابتة (عربي دائماً)
   */
  getLanguage(): string {
    return this.LANGUAGE;
  }

  /**
   * تحديث الإعدادات
   */
  async updateSettings(updates: Partial<AppSettings>) {
    // منع تغيير اللغة - إزالة حقل اللغة إذا كان في التحديث
    const { language, ...safeUpdates } = updates as any;
    this.settings = { ...this.settings, ...safeUpdates };
    await this.saveSettings();
  }

  /**
   * تعديل سرعة الكلام
   */
  async setSpeechRate(rate: number) {
    const clampedRate = Math.max(0.5, Math.min(2, rate));
    await this.updateSettings({ speechRate: clampedRate });
  }

  /**
   * تعديل مستوى الصوت
   */
  async setVolume(volume: number) {
    const clampedVolume = Math.max(0, Math.min(1, volume));
    await this.updateSettings({ volume: clampedVolume });
  }

  /**
   * تفعيل/تعطيل الاهتزازات
   */
  async setHaptics(enabled: boolean) {
    await this.updateSettings({ enableHaptics: enabled });
  }

  /**
   * تفعيل/تعطيل الإشعارات
   */
  async setNotifications(enabled: boolean) {
    await this.updateSettings({ enableNotifications: enabled });
  }

  /**
   * حفظ الإعدادات محلياً
   */
  private async saveSettings() {
    try {
      await AsyncStorage.setItem(this.storageKey, JSON.stringify(this.settings));
    } catch (error) {
      console.error('Error saving settings:', error);
    }
  }

  /**
   * إعادة تعيين الإعدادات إلى الافتراضية
   */
  async resetSettings() {
    this.settings = { ...DEFAULT_SETTINGS };
    await this.saveSettings();
  }
}

export const settingsService = new SettingsService();
