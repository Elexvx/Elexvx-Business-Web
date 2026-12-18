export const humiteAssetRoot: string;
export const humiteScenePath: string;
export const humiteAssetPaths: string[];
export function isHumitePublicBuild(env?: NodeJS.Dict<string>): boolean;
export function assertHumiteEmbargo(root: string): Promise<void>;
