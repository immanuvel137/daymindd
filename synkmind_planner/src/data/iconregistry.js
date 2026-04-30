export const ICON_CATEGORIES = {
  Bathroom: ['bath', 'shower', 'toilet', 'sink', 'toothbrush', 'soap', 'razor', 'towel', 'mirror', 'comb', 'drop', 'bottle', 'spray', 'sponge', 'brush', 'scale', 'dryer', 'bucket', 'wash', 'clean'],
  Clothes: ['shirt', 'pants', 'dress', 'shoe', 'sock', 'hat', 'jacket', 'tie', 'shorts', 'hanger', 'watch', 'bag', 'glasses', 'ring', 'laundry', 'iron', 'wardrobe', 'scarf', 'glove', 'belt'],
  Household: ['home', 'lamp', 'chair', 'table', 'bed', 'sofa', 'door', 'window', 'key', 'lock', 'broom', 'vacuum', 'plant', 'frame', 'tool', 'wrench', 'hammer', 'box', 'shelf', 'fan'],
  School: ['book', 'pencil', 'pen', 'ruler', 'backpack', 'board', 'graduation', 'calculator', 'paper', 'clip', 'folder', 'exam', 'library', 'globe', 'microscope', 'palette', 'marker', 'notebook', 'desk', 'bell'],
  Office: ['briefcase', 'calendar', 'mail', 'inbox', 'printer', 'scanner', 'phone', 'meeting', 'chart', 'presentation', 'clipboard', 'stamp', 'pin', 'file', 'folder-open', 'database', 'server', 'coffee', 'task', 'target'],
  Transport: ['car', 'bus', 'train', 'bike', 'scooter', 'plane', 'ship', 'truck', 'taxi', 'metro', 'walk', 'map', 'route', 'parking', 'fuel', 'wheel', 'traffic', 'helmet', 'garage', 'bridge'],
  Activities: ['run', 'swim', 'gym', 'yoga', 'game', 'paint', 'camera', 'movie', 'camp', 'hike', 'dance', 'cook', 'garden', 'fish', 'basketball', 'football', 'tennis', 'chess', 'medal', 'flag'],
  Animals: ['cat', 'dog', 'bird', 'fish', 'horse', 'cow', 'pig', 'rabbit', 'bear', 'lion', 'tiger', 'monkey', 'frog', 'bug', 'bee', 'butterfly', 'paw', 'deer', 'whale', 'snake'],
  'Digital & Apps': ['app', 'code', 'terminal', 'cloud', 'wifi', 'bluetooth', 'mobile', 'desktop', 'tablet', 'mouse', 'keyboard', 'headphones', 'camera-app', 'chat', 'email', 'browser', 'shield', 'download', 'upload', 'sync'],
  'Food & Drinks': ['apple', 'banana', 'bread', 'pizza', 'burger', 'egg', 'fish-food', 'cake', 'icecream', 'coffee', 'tea', 'water', 'juice', 'wine', 'fork', 'spoon', 'bowl', 'pot', 'pan', 'grocery'],
  Health: ['heart', 'pulse', 'pill', 'doctor', 'hospital', 'bandage', 'syringe', 'stethoscope', 'tooth', 'eye', 'brain', 'lungs', 'mask', 'thermometer', 'sleep', 'meditation', 'nutrition', 'first-aid', 'wheelchair', 'fitness'],
  Human: ['user', 'users', 'smile', 'baby', 'adult', 'family', 'hand', 'thumb', 'face', 'voice', 'walk-human', 'work', 'teacher', 'student', 'doctor-human', 'chef', 'artist', 'developer', 'leader', 'support'],
  Leisure: ['book-open', 'beach', 'sun', 'moon', 'ticket', 'gift', 'party', 'travel', 'hotel', 'pool', 'spa', 'puzzle', 'cards', 'dice', 'kite', 'balloon', 'star', 'fire', 'tent', 'umbrella'],
  Music: ['music', 'note', 'guitar', 'piano', 'drum', 'mic', 'speaker', 'radio', 'album', 'playlist', 'vinyl', 'headset', 'violin', 'trumpet', 'sax', 'flute', 'wave', 'metronome', 'concert', 'equalizer'],
  Nature: ['tree', 'leaf', 'flower', 'mountain', 'river', 'cloud-nature', 'rain', 'snow', 'wind', 'fire-nature', 'earth', 'seed', 'forest', 'island', 'moon-nature', 'sunrise', 'wave-nature', 'rock', 'eco', 'sprout'],
  Objects: ['star-object', 'heart-object', 'flag-object', 'bookmark', 'tag', 'bell-object', 'clock', 'timer', 'wallet', 'credit-card', 'coin', 'box-object', 'magnet', 'battery', 'bulb', 'anchor', 'rocket', 'crown', 'trophy', 'gem'],
  Symbols: ['check', 'x', 'plus', 'minus', 'alert', 'info', 'question', 'arrow-up', 'arrow-down', 'arrow-left', 'arrow-right', 'refresh', 'search', 'filter', 'menu', 'dots', 'hash', 'at', 'percent', 'infinity'],
}

const shapeNames = ['circle', 'square', 'diamond', 'badge', 'bolt', 'drop', 'pin', 'flag', 'star', 'heart', 'book', 'tool', 'screen', 'food', 'person', 'leaf']

export const ICON_REGISTRY = Object.entries(ICON_CATEGORIES).flatMap(([category, names], categoryIndex) =>
  names.map((name, index) => ({
    id: `${category.toLowerCase().replaceAll(' ', '-').replaceAll('&', 'and')}-${name}`,
    name,
    label: name.split('-').map(part => part.charAt(0).toUpperCase() + part.slice(1)).join(' '),
    category,
    source: index % 5 === 0 ? 'iconify-fallback' : 'tabler',
    shape: shapeNames[(index + categoryIndex) % shapeNames.length],
  }))
)

export const getIconById = (id) => ICON_REGISTRY.find(icon => icon.id === id) || ICON_REGISTRY[0]
