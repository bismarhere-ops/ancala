/**
 * Makes a phone photo small enough to send with a report.
 *
 * Phone photos are 3-10 MB each; hosts accept about 4.5 MB for the whole
 * report, and a hiker may have one bar of signal. 1,600 px still shows a
 * fallen tree clearly at a few hundred KB. Drawing the photo again also drops
 * its hidden data (the GPS position and phone model), so an anonymous report
 * stays anonymous.
 */
const MAX_SIDE = 1600;

/** The most that one report's photos may weigh together. */
export const MAX_PHOTOS_BYTES = 4 * 1024 * 1024;

export async function shrinkPhoto(file: File): Promise<File> {
  try {
    const image = await createImageBitmap(file, { imageOrientation: "from-image" });
    const scale = Math.min(1, MAX_SIDE / Math.max(image.width, image.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(image.width * scale);
    canvas.height = Math.round(image.height * scale);
    canvas.getContext("2d")!.drawImage(image, 0, 0, canvas.width, canvas.height);
    image.close();
    const blob = await new Promise<Blob | null>((done) => canvas.toBlob(done, "image/jpeg", 0.8));
    if (!blob) return file;
    return new File([blob], file.name.replace(/\.\w+$/, "") + ".jpg", { type: "image/jpeg" });
  } catch {
    // A format this browser cannot open (HEIC outside Safari): send it as it is.
    return file;
  }
}
