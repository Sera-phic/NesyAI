# Avatar Model Setup

## Getting Your Ready Player Me Avatar

### Option 1: Use Ready Player Me Avatar Creator (Recommended)

1. **Go to Ready Player Me**
   - Visit: https://readyplayer.me/
   - Click "Create Avatar"

2. **Customize Your Avatar**
   - Choose gender/appearance
   - Customize face, hair, clothing
   - Make it look friendly and professional (therapist-style)

3. **Export the Avatar**
   - After customization, click "Done"
   - You'll get a URL like: `https://models.readyplayer.me/XXXXXXXX.glb`
   - Copy this URL

4. **Download the GLB File**
   - Visit your avatar URL in a browser
   - It will download a `.glb` file
   - Rename it to `nesy-avatar.glb`
   - Place it in this folder: `public/models/nesy-avatar.glb`

### Option 2: Use a Temporary Placeholder

If you want to test without creating an avatar yet:

1. Download any free GLB model from:
   - https://sketchfab.com/3d-models?features=downloadable&sort_by=-likeCount
   - Filter by "Free" and "Downloadable"
   - Search for "character" or "avatar"

2. Rename to `nesy-avatar.glb` and place here

### Option 3: Use Ready Player Me SDK (Advanced)

For production, you can integrate Ready Player Me's SDK to let users create their own avatars:

```typescript
import { Avatar } from '@readyplayer.me/react-avatar';

<Avatar
  modelSrc="https://models.readyplayer.me/XXXXXXXX.glb"
  onLoad={() => console.log('Avatar loaded')}
/>
```

## File Requirements

- **Format**: GLB (preferred) or GLTF
- **Size**: < 5MB (compress if larger)
- **Rigging**: Must be rigged for animations
- **Optimization**: Run through https://gltf.report/ to optimize

## Current Setup

The avatar component expects:
- File location: `/public/models/nesy-avatar.glb`
- File size: < 5MB
- Format: GLB with embedded textures

## Testing Without a Model

If you don't have a model yet, the component will show an error. You can:

1. Temporarily comment out the `<AvatarModel />` line in `NesyAvatar.tsx`
2. Add a placeholder sphere:

```typescript
<mesh>
  <sphereGeometry args={[1, 32, 32]} />
  <meshStandardMaterial color={COLORS.PRIMARY_ACCENT} />
</mesh>
```

## Troubleshooting

### "Failed to load model"
- Check file exists at `/public/models/nesy-avatar.glb`
- Verify file is a valid GLB
- Check file size < 5MB
- Open browser console for detailed errors

### Model looks broken
- Model might not be rigged correctly
- Try a different Ready Player Me avatar
- Check the model in https://gltf-viewer.donmccurdy.com/

### Performance issues
- Compress the model at https://gltf.report/
- Reduce texture sizes
- Simplify geometry (lower poly count)
