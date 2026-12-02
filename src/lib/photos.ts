import { ImageManipulator, SaveFormat } from 'expo-image-manipulator';
import { Directory, File, Paths } from 'expo-file-system';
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
    return { status: 'picked', uri: await keepForGood(saved.uri) };
  } catch {
    return { status: 'error' };
  }
}

/**
 * The compressed photo lands in the cache, which the phone may clear when space runs low.
 * Copy it into the app's documents folder so memories and covers don't lose their photos.
 */
async function keepForGood(uri: string): Promise<string> {
  try {
    const dir = new Directory(Paths.document, 'photos');
    if (!dir.exists) dir.create({ idempotent: true });
    const dest = new File(dir, `${Date.now()}-${Math.random().toString(36).slice(2, 8)}.jpg`);
    await new File(uri).copy(dest);
    return dest.uri;
  } catch {
    return uri;
  }
}
