import Image from "next/image";
type PROP = {
  imageUrls: string[];
};
export default function ImageDisplay({ imageUrls }: PROP) {
  return (
    <div className="scroll-track grid w-full grid-cols-2 gap-2 overflow-y-auto">
      {imageUrls.map((image: string, index: number) => (
        <Image
          key={index}
          className="aspect-square w-full rounded-lg object-cover"
          src={image}
          alt="Image preview"
          width={160}
          height={160}
          unoptimized
        />
      ))}
    </div>
  );
}
