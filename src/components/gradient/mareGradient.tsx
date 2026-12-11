import { useEffect, useRef, type ComponentProps } from 'react';
import { Mare, type MareInput } from '@plovatto/mare-animations';

interface MareCanvasProps extends ComponentProps<'canvas'> {
    options: MareInput;
    onUnsupported?: () => void;
}

export function MareCanvas({ options, onUnsupported, ...canvasProps }: MareCanvasProps) {
    const canvasRef = useRef<HTMLCanvasElement | null>(null);

    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;

        let gradient: Mare;
        try {
            gradient = new Mare(canvas, options);
        } catch {
            onUnsupported?.();
            return;
        }
        return () => gradient.destroy();
    }, [options, onUnsupported]);

    return <canvas ref={canvasRef} {...canvasProps} />;
}
