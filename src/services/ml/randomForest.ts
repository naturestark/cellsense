/**
 * Lightweight, deterministic browser-native Random Forest Regressor (CART ensemble).
 * Uses seeded Mulberry32 PRNG for reproducible training and testing.
 * Limitation: Tree ensembles produce piecewise-constant predictions outside the
 * observed training domain and do not linearly extrapolate beyond training cycles.
 */

interface TreeNode {
  isLeaf: boolean;
  value: number;
  featureIndex?: number;
  threshold?: number;
  left?: TreeNode;
  right?: TreeNode;
}

export interface RandomForestModel {
  trees: TreeNode[];
  nTrees: number;
  maxDepth: number;
}

function createSeededRng(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state += 0x6d2b79f5;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function meanOf(values: number[]): number {
  if (values.length === 0) return 0;
  return values.reduce((a, b) => a + b, 0) / values.length;
}

function varianceOf(values: number[]): number {
  if (values.length <= 1) return 0;
  const m = meanOf(values);
  let sumSq = 0;
  for (const v of values) {
    const d = v - m;
    sumSq += d * d;
  }
  return sumSq / values.length;
}

function buildTree(
  X: number[][],
  y: number[],
  indices: number[],
  depth: number,
  maxDepth: number,
  minSamplesSplit: number,
  minSamplesLeaf: number,
  maxFeatures: number,
  rng: () => number
): TreeNode {
  const subsetY = indices.map((i) => y[i]);
  const leafValue = meanOf(subsetY);

  if (depth >= maxDepth || indices.length < minSamplesSplit || varianceOf(subsetY) < 1e-12) {
    return { isLeaf: true, value: leafValue };
  }

  const totalFeatures = X[0].length;
  const featurePool = Array.from({ length: totalFeatures }, (_, i) => i);
  for (let i = featurePool.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1));
    const tmp = featurePool[i];
    featurePool[i] = featurePool[j];
    featurePool[j] = tmp;
  }
  const chosenFeatures = featurePool.slice(0, Math.min(maxFeatures, totalFeatures));

  let bestScore = Infinity;
  let bestFeature = -1;
  let bestThreshold = 0;
  let bestLeft: number[] = [];
  let bestRight: number[] = [];

  for (const fIdx of chosenFeatures) {
    const uniqueVals = Array.from(new Set(indices.map((i) => X[i][fIdx]))).sort((a, b) => a - b);
    if (uniqueVals.length < 2) continue;

    // Sample up to 24 candidate midpoints for fast browser execution
    const step = Math.max(1, Math.floor((uniqueVals.length - 1) / 24));
    for (let k = 0; k < uniqueVals.length - 1; k += step) {
      const threshold = (uniqueVals[k] + uniqueVals[k + 1]) / 2;
      const leftIdx: number[] = [];
      const rightIdx: number[] = [];
      const leftY: number[] = [];
      const rightY: number[] = [];

      for (const idx of indices) {
        if (X[idx][fIdx] <= threshold) {
          leftIdx.push(idx);
          leftY.push(y[idx]);
        } else {
          rightIdx.push(idx);
          rightY.push(y[idx]);
        }
      }

      if (leftIdx.length < minSamplesLeaf || rightIdx.length < minSamplesLeaf) {
        continue;
      }

      const weightedVar =
        (leftY.length * varianceOf(leftY) + rightY.length * varianceOf(rightY)) / indices.length;

      if (weightedVar < bestScore) {
        bestScore = weightedVar;
        bestFeature = fIdx;
        bestThreshold = threshold;
        bestLeft = leftIdx;
        bestRight = rightIdx;
      }
    }
  }

  if (bestFeature === -1) {
    return { isLeaf: true, value: leafValue };
  }

  return {
    isLeaf: false,
    value: leafValue,
    featureIndex: bestFeature,
    threshold: bestThreshold,
    left: buildTree(X, y, bestLeft, depth + 1, maxDepth, minSamplesSplit, minSamplesLeaf, maxFeatures, rng),
    right: buildTree(X, y, bestRight, depth + 1, maxDepth, minSamplesSplit, minSamplesLeaf, maxFeatures, rng),
  };
}

function predictTree(node: TreeNode, x: number[]): number {
  if (node.isLeaf || node.featureIndex === undefined || node.threshold === undefined) {
    return node.value;
  }
  return (x[node.featureIndex] ?? 0) <= node.threshold
    ? predictTree(node.left!, x)
    : predictTree(node.right!, x);
}

export function fitRandomForest(
  X: number[][],
  y: number[],
  nTrees = 25,
  maxDepth = 6,
  seed = 42
): RandomForestModel {
  const n = X.length;
  if (n === 0) {
    return { trees: [], nTrees: 0, maxDepth };
  }
  const safeTrees = Math.max(5, Math.min(50, Math.round(nTrees)));
  const p = X[0].length;
  const maxFeatures = p <= 2 ? p : Math.max(1, Math.ceil(Math.sqrt(p)));
  const rng = createSeededRng(seed);
  const trees: TreeNode[] = [];

  for (let t = 0; t < safeTrees; t += 1) {
    const bootstrapIndices: number[] = [];
    for (let i = 0; i < n; i += 1) {
      bootstrapIndices.push(Math.floor(rng() * n));
    }
    trees.push(buildTree(X, y, bootstrapIndices, 0, maxDepth, 4, 2, maxFeatures, rng));
  }

  return { trees, nTrees: safeTrees, maxDepth };
}

export function predictRandomForest(model: RandomForestModel, x: number[]): number {
  if (model.trees.length === 0) return 0;
  let sum = 0;
  for (const tree of model.trees) {
    sum += predictTree(tree, x);
  }
  return sum / model.trees.length;
}
