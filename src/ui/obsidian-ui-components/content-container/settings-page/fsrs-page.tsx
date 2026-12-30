import { Notice, Setting, SettingGroup } from "obsidian";
import { FSRS7_DEFAULT_WEIGHTS } from "ts-fsrs/models/fsrs-7";

import { DEFAULT_SETTINGS, isValidFsrsDesiredRetention } from "src/data/settings";
import { t } from "src/lang/helpers";
import {
    Fsrs7FitRecord,
    MIN_PREDICTIONS_TO_FIT,
} from "src/scheduling/algorithms/fsrs/fitting/fsrs7-fitter";
import { parseFsrs7Weights } from "src/scheduling/algorithms/fsrs/fsrs-schedulers";
import { SettingsPage } from "src/ui/obsidian-ui-components/content-container/settings-page/settings-page";
import { moment } from "src/utils/moment";

/**
 * The settings of FSRS, opened from the scheduling page.
 *
 * @class FsrsPage
 * @extends {SettingsPage}
 */
export class FsrsPage extends SettingsPage {
    render(): void {
        this.containerEl.empty();
        const group = new SettingGroup(this.containerEl);
        this.addDesiredRetentionSetting(group);
        this.addFitSettings(group);
    }

    protected backToMainPage(): void {
        this.openPage("scheduling-page");
    }

    private addDesiredRetentionSetting(group: SettingGroup): void {
        group.addSetting((setting: Setting) => {
            setting
                .setName("FSRS desired retention")
                .setDesc("Target recall probability used by FSRS for flashcard scheduling.")
                .addExtraButton((button) => {
                    button
                        .setIcon("reset")
                        .setTooltip(t("RESET_DEFAULT"))
                        .onClick(async () => {
                            this.settingsManager.settings.fsrsDesiredRetention =
                                DEFAULT_SETTINGS.fsrsDesiredRetention;
                            await this.settingsManager.save();
                            this.display();
                        });
                })
                .addText((text) =>
                    text
                        .setValue(this.settingsManager.settings.fsrsDesiredRetention.toString())
                        .onChange((value) => {
                            this.applySettingsUpdate(async () => {
                                const numValue = Number(value);
                                if (!isValidFsrsDesiredRetention(numValue)) {
                                    new Notice(
                                        "FSRS desired retention must be greater than 0 and less than 1.",
                                    );
                                    text.setValue(
                                        this.settingsManager.settings.fsrsDesiredRetention.toString(),
                                    );
                                    return;
                                }

                                this.settingsManager.settings.fsrsDesiredRetention = numValue;
                                await this.settingsManager.save();
                            });
                        }),
                );
        });
    }

    private addFitSettings(group: SettingGroup): void {
        const settings = this.settingsManager.settings;
        const fitter = this.plugin.fsrs7Fitter;

        group.addSetting((setting: Setting) => {
            setting
                .setName(t("FSRS7_AUTO_FIT"))
                .setDesc(t("FSRS7_AUTO_FIT_DESC", { minimum: MIN_PREDICTIONS_TO_FIT }))
                .addToggle((toggle) =>
                    toggle.setValue(settings.fsrs7AutoFit).onChange(async (value) => {
                        settings.fsrs7AutoFit = value;
                        await this.settingsManager.save();
                        await fitter.update();
                        this.display();
                    }),
                );
        });

        group.addSetting((setting: Setting) => {
            const descriptions: string[] = [t("FSRS7_WEIGHTS_DESC")];
            if (settings.fsrs7LastFit !== null) {
                const lastFit: Fsrs7FitRecord = settings.fsrs7LastFit;
                descriptions.push(
                    t(lastFit.accepted ? "FSRS7_FIT_ACCEPTED" : "FSRS7_FIT_REJECTED", {
                        date: moment(lastFit.fittedAt).format("YYYY-MM-DD"),
                        count: lastFit.predictions,
                        tested: lastFit.heldOutPredictions,
                        fitted: lastFit.fittedLogLoss.toFixed(4),
                        current: lastFit.currentLogLoss.toFixed(4),
                    }),
                );
            }
            setting.setName(t("FSRS7_WEIGHTS"));
            for (const description of descriptions) {
                setting.descEl.createDiv({ text: description });
            }
            const usableReviewsEl = setting.descEl.createDiv();
            setting
                .addButton((button) => {
                    button
                        .setButtonText(t("FSRS7_FIT_NOW"))
                        .setDisabled(true)
                        .onClick(async () => {
                            button.setButtonText(t("FSRS7_FITTING")).setDisabled(true);
                            try {
                                await fitter.fit();
                            } finally {
                                this.display();
                            }
                        });
                    // There may be new reviews since the fitter read the history
                    void fitter.readHistory().then(() => {
                        usableReviewsEl.setText(
                            t("FSRS7_USABLE_REVIEWS", {
                                count: fitter.predictionCount,
                                minimum: MIN_PREDICTIONS_TO_FIT,
                            }),
                        );
                        button.setDisabled(!fitter.hasEnoughHistory);
                    });
                })
                .addExtraButton((button) => {
                    button
                        .setIcon("reset")
                        .setTooltip(t("RESET_DEFAULT"))
                        .onClick(async () => {
                            await fitter.setWeights(null);
                            this.display();
                        });
                })
                .addTextArea((text) => {
                    text.setPlaceholder(FSRS7_DEFAULT_WEIGHTS.join(", "));
                    text.setValue(settings.fsrs7Weights?.join(", ") ?? "");
                    // Only when the input is complete, not while typing
                    text.inputEl.addEventListener("change", () => {
                        let weights: number[] | null;
                        try {
                            weights = parseFsrs7Weights(text.getValue());
                        } catch (error) {
                            new Notice(
                                t("FSRS7_WEIGHTS_INVALID", { error: (error as Error).message }),
                            );
                            return;
                        }
                        void fitter.setWeights(weights);
                    });
                });
        });
    }
}
