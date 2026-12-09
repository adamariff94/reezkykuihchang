/** Work in sen (whole numbers) so RM0.50 + RM0.50 never becomes RM0.9999. */
export const toSen = (rm: number) => Math.round(rm * 100);
export const formatRM = (sen: number) => `RM${(sen / 100).toFixed(2)}`;
