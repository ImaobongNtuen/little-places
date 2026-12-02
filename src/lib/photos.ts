import { ImageManipulator, SaveFormat } from 'expo-image-manipulator';
import * as ImagePicker from 'expo-image-picker';

export type PickResult =
  | { status: 'picked'; uri: string }
  | { status: 'cancelled' }
  | { status: 'denied' }
  | { status: 'error' };

/**
 * Asks for photo access only now (when the user tapped "add photo"), then shrinks the
 * picture to ~1080px wide JPEG so uploads stay light on Lagos mobile data.
 */
export async function pickAndCompressPhoto(aspect: [number, number] = [4, 5]): Promise<PickResult> {
  try {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) return { status: 'denied' };

    const picked = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect,
      quality: 1,
    });
    const asset = picked.canceled ? undefined : picked.assets[0];
    if (!asset) return { status: 'cancelled' };

    const context = ImageManipulator.manipulate(asset.uri);
    if (asset.width > 1080) context.resize({ width: 1080 });
    const rendered = await context.renderAsync();
    const saved = await rendered.saveAsync({ compress: 0.7, format: SaveFormat.JPEG });
    return { status: 'picked', uri: saved.uri };
  } catch {
    return { status: 'error' };
  }
}
