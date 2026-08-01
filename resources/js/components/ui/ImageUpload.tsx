import React, { useRef, useState } from 'react';
import { Upload, X, Image as ImageIcon, Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';

interface ImageUploadProps {
    value?: string[];
    onChange: (files: string[]) => void;
    maxFiles?: number;
    maxSize?: number; // in MB
    accept?: string;
    label?: string;
    error?: string;
}

export function ImageUpload({
    value = [],
    onChange,
    maxFiles = 5,
    maxSize = 5, // 5MB default
    accept = 'image/*',
    label = 'Upload Images',
    error,
}: ImageUploadProps) {
    const [uploading, setUploading] = useState(false);
    const [dragOver, setDragOver] = useState(false);
    const [previewErrors, setPreviewErrors] = useState<Record<number, string>>({});
    const fileInputRef = useRef<HTMLInputElement>(null);

    const handleFileUpload = async (files: FileList) => {
        const fileArray = Array.from(files);
        
        // Validate file count
        if (value.length + fileArray.length > maxFiles) {
            alert(`Maximum ${maxFiles} images allowed`);
            return;
        }

        // Validate file size
        const oversizedFile = fileArray.find(file => file.size > maxSize * 1024 * 1024);
        if (oversizedFile) {
            alert(`File "${oversizedFile.name}" exceeds ${maxSize}MB limit`);
            return;
        }

        setUploading(true);
        setPreviewErrors({});

        try {
            // Convert files to base64 for preview
            const newImages = await Promise.all(
                fileArray.map((file) => {
                    return new Promise<string>((resolve, reject) => {
                        const reader = new FileReader();
                        reader.onloadend = () => {
                            resolve(reader.result as string);
                        };
                        reader.onerror = () => {
                            reject(new Error(`Failed to read file: ${file.name}`));
                        };
                        reader.readAsDataURL(file);
                    });
                })
            );

            onChange([...value, ...newImages]);
        } catch (error) {
            console.error('Error uploading images:', error);
            alert('Failed to upload images. Please try again.');
        } finally {
            setUploading(false);
        }
    };

    const removeImage = (index: number) => {
        const newImages = [...value];
        newImages.splice(index, 1);
        onChange(newImages);
        
        // Clear any errors for this image
        if (previewErrors[index]) {
            const newErrors = { ...previewErrors };
            delete newErrors[index];
            setPreviewErrors(newErrors);
        }
    };

    const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
        e.preventDefault();
        setDragOver(false);
        
        if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
            handleFileUpload(e.dataTransfer.files);
        }
    };

    const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
        e.preventDefault();
        setDragOver(true);
    };

    const handleDragLeave = (e: React.DragEvent<HTMLDivElement>) => {
        e.preventDefault();
        setDragOver(false);
    };

    const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files.length > 0) {
            handleFileUpload(e.target.files);
            e.target.value = ''; // Reset input
        }
    };

    return (
        <div className="flex flex-col gap-3">
            <label className="text-sm font-medium text-foreground">
                {label}
                {maxFiles > 0 && (
                    <span className="text-xs text-muted-foreground ml-2">
                        (max {maxFiles} files)
                    </span>
                )}
            </label>

            {/* Upload Area */}
            <div
                className={cn(
                    "relative rounded-lg border-2 border-dashed transition-all duration-200",
                    dragOver ? "border-[#00AEEF] bg-[#00AEEF]/10" : "border-border bg-muted/5",
                    error ? "border-red-500" : "hover:border-[#00AEEF]/50 hover:bg-muted/10",
                    "min-h-[140px] flex flex-col items-center justify-center cursor-pointer"
                )}
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
                onClick={() => fileInputRef.current?.click()}
            >
                {uploading ? (
                    <div className="flex flex-col items-center gap-2 py-8">
                        <Loader2 className="h-8 w-8 animate-spin text-[#00AEEF]" />
                        <p className="text-sm text-muted-foreground">Uploading images...</p>
                    </div>
                ) : (
                    <div className="flex flex-col items-center gap-2 py-6 px-4 text-center">
                        <div className="rounded-full bg-muted/20 p-3">
                            <Upload className="h-6 w-6 text-muted-foreground/60" />
                        </div>
                        <p className="text-sm font-medium text-foreground">
                            Drop images here or click to browse
                        </p>
                        <p className="text-xs text-muted-foreground">
                            {accept} • Max {maxSize}MB per file
                        </p>
                        <p className="text-xs text-muted-foreground mt-1">
                            <span className="font-medium text-[#00AEEF]">{value.length}</span> / {maxFiles} files uploaded
                        </p>
                    </div>
                )}
                <input
                    ref={fileInputRef}
                    type="file"
                    multiple
                    accept={accept}
                    className="hidden"
                    onChange={handleFileInputChange}
                    disabled={uploading}
                />
            </div>

            {error && (
                <p className="text-xs text-red-500 flex items-center gap-1">
                    <span className="inline-block w-1 h-1 rounded-full bg-red-500" />
                    {error}
                </p>
            )}

            {/* Image Previews */}
            {value.length > 0 && (
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3 mt-2">
                    {value.map((image, index) => (
                        <div
                            key={index}
                            className="group relative rounded-lg overflow-hidden border border-border bg-background aspect-square hover:shadow-md transition-shadow"
                        >
                            <img
                                src={image}
                                alt={`Upload ${index + 1}`}
                                className="w-full h-full object-cover"
                                onError={() => {
                                    setPreviewErrors(prev => ({
                                        ...prev,
                                        [index]: 'Failed to load image'
                                    }));
                                }}
                            />
                            {previewErrors[index] && (
                                <div className="absolute inset-0 flex items-center justify-center bg-black/50">
                                    <span className="text-xs text-white text-center px-2">
                                        {previewErrors[index]}
                                    </span>
                                </div>
                            )}
                            <button
                                onClick={(e) => {
                                    e.stopPropagation();
                                    removeImage(index);
                                }}
                                className="absolute top-1.5 right-1.5 p-1 rounded-full bg-black/60 text-white hover:bg-red-500 transition-all opacity-0 group-hover:opacity-100 hover:scale-110"
                                title="Remove image"
                            >
                                <X className="h-3.5 w-3.5" />
                            </button>
                            <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/60 to-transparent text-white text-xs px-2 py-1.5 text-center">
                                {index + 1} / {value.length}
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}