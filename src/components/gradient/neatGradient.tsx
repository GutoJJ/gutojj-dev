import { useEffect, useRef, type ComponentProps } from 'react';
import { NeatGradient, type NeatConfig } from '@firecms/neat';

const BASE_CONFIG: Omit<NeatConfig, 'colors'> = {
    speed: 1.5,
    horizontalPressure: 3,
    verticalPressure: 5,
    waveFrequencyX: 1,
    waveFrequencyY: 3,
    waveAmplitude: 8,
    shadows: 0,
    highlights: 2,
    colorBrightness: 1,
    colorSaturation: 6,
    wireframe: false,
    antialias: false,
    colorBlending: 7,
    backgroundColor: '#003FFF',
    backgroundAlpha: 1,
    grainIntensity: 0,
    resolution: 0.25,
    // @ts-expect-error renderScale is missing from the NeatConfig types
    renderScale: 0.25,
    yOffset: 0,
    yOffsetWaveMultiplier: 1.8,
    yOffsetColorMultiplier: 2,
    yOffsetFlowMultiplier: 2.2,
    flowDistortionA: 3.7,
    flowDistortionB: 1.4,
    flowScale: 2.9,
    flowEase: 0.32,
    flowEnabled: false,
    enableProceduralTexture: false,
    transparentTextureVoid: false,
    textureVoidLikelihood: 0.27,
    textureVoidWidthMin: 60,
    textureVoidWidthMax: 420,
    textureBandDensity: 1.2,
    textureColorBlending: 0.06,
    textureSeed: 333,
    textureEase: 0.8,
    proceduralBackgroundColor: '#0E0707',
    textureShapeTriangles: 20,
    textureShapeCircles: 15,
    textureShapeBars: 15,
    textureShapeSquiggles: 10,
    domainWarpEnabled: false,
    domainWarpIntensity: 0,
    domainWarpScale: 3,
    vignetteIntensity: 0,
    vignetteRadius: 0.8,
    fresnelEnabled: false,
    fresnelPower: 2,
    fresnelIntensity: 0.5,
    fresnelColor: '#FFFFFF',
    iridescenceEnabled: false,
    iridescenceIntensity: 0.5,
    iridescenceSpeed: 1,
    bloomIntensity: 0,
    bloomThreshold: 0.7,
    chromaticAberration: 0,
    shapeType: 'plane',
    shapeRotationX: 0,
    shapeRotationY: 0,
    shapeRotationZ: 0,
    shapeAutoRotateSpeedX: 0,
    shapeAutoRotateSpeedY: 0,
    sphereRadius: 15,
    torusRadius: 15,
    torusTube: 5,
    cylinderRadius: 10,
    cylinderHeight: 40,
    planeBend: 0,
    planeTwist: 0,
    silhouetteFade: 0.25,
    cylinderFade: 0.08,
    ribbonFade: 0.05,
    flatShading: true,
    cameraLock: true,
    cameraX: 0,
    cameraY: 0,
    cameraZ: 0,
    cameraRotationX: 0,
    cameraRotationY: 0,
    cameraRotationZ: 0,
    cameraZoom: 1,
};

interface NeatCanvasProps extends ComponentProps<'canvas'> {
    /** Must be a stable reference: a new array recreates the WebGL scene. */
    colors: NeatConfig['colors'];
    /** Called when the browser has no WebGL. Must be a stable reference. */
    onUnsupported?: () => void;
}

export function NeatCanvas({ colors, onUnsupported, ...canvasProps }: NeatCanvasProps) {
    const canvasRef = useRef<HTMLCanvasElement | null>(null);

    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;

        const supportsWebGL = Boolean(
            canvas.getContext('webgl') || canvas.getContext('experimental-webgl') || canvas.getContext('webgl2'),
        );

        if (!supportsWebGL) {
            onUnsupported?.();
            return;
        }

        const gradient = new NeatGradient({ ref: canvas, ...BASE_CONFIG, colors });
        return () => gradient.destroy();
    }, [colors, onUnsupported]);

    return <canvas ref={canvasRef} {...canvasProps} />;
}
