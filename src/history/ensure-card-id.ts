import { DataStore } from "src/data/data-store/base/data-store";
import { Card } from "src/data/data-structures/card/card";
import { generateCardId } from "src/data/data-structures/card/card-id";

/**
 * Returns the card's id. A card without an id gets a new one, which is written to the card's scheduling comment
 * right away, so that every id that shows up in the usage history can be found in the vault.
 *
 * @param {Card} card - The card.
 * @returns {Promise<string>} - The card's id.
 */
export async function ensureCardId(card: Card): Promise<string> {
    if (card.id !== null) return card.id;

    card.id = generateCardId();
    try {
        await DataStore.getInstance().writeSchedule(card.question);
        return card.id;
    } catch (error) {
        card.id = null;
        throw error;
    }
}
