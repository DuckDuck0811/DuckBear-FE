<template>
  <v-layout class="min-vh-100">
    <AppHeader />
    <StudentSidebar />

    <v-main class="path-page">
      <v-container class="path-container py-6 py-md-8 px-4 px-md-8">
        <header class="path-header d-flex flex-wrap align-center justify-space-between ga-4 mb-6">
          <div class="d-flex align-center ga-3">
            <div class="path-logo-box"><v-icon icon="mdi-map-marker-path" color="primary" size="24" /></div>
            <div>
              <h1 class="path-title mb-1">{{ t('studentPath.title') }}</h1>
              <p class="path-subtitle mb-0">{{ t('studentPath.subtitle') }}</p>
            </div>
          </div>
          <v-btn color="primary" variant="tonal" rounded="pill" prepend-icon="mdi-refresh" :loading="loading" @click="loadPath">
            {{ t('studentPath.refresh') }}
          </v-btn>
        </header>

        <v-alert v-if="error" type="error" variant="tonal" rounded="xl" class="mb-5" closable>
          {{ error }}
        </v-alert>

        <v-row v-if="loading" aria-label="Loading learning path">
          <v-col cols="12"><v-skeleton-loader type="article, list-item-three-line" rounded="xl" /></v-col>
        </v-row>

        <v-card v-else-if="!enabled" class="empty-card pa-8 text-center" variant="flat">
          <v-icon icon="mdi-map-marker-off-outline" size="42" color="primary" class="mb-3" />
          <div class="text-subtitle-1 font-weight-bold">{{ t('studentPath.disabled') }}</div>
        </v-card>

        <v-card v-else-if="allSteps.length === 0" class="empty-card pa-8 pa-md-12 text-center" variant="flat">
          <div class="empty-illustration mb-4"><v-icon icon="mdi-map-outline" size="42" color="primary" /></div>
          <div class="text-h6 font-weight-bold">{{ t('studentPath.emptyTitle') }}</div>
          <div class="empty-copy mt-2">{{ t('studentPath.emptyHint') }}</div>
        </v-card>

        <template v-else>
          <v-card class="path-intro mb-5 d-flex align-center ga-4 pa-4 pa-md-5" variant="flat" rounded="xl">
            <div class="path-intro-icon"><v-icon icon="mdi-compass-outline" size="25" /></div>
            <div class="flex-grow-1">
              <div class="font-weight-bold">{{ t('studentPath.pathGuideTitle') }}</div>
              <p class="text-body-2 mb-0 mt-1">{{ t('studentPath.pathGuide') }}</p>
            </div>
            <v-chip class="step-count" size="small" color="primary" variant="tonal">
              {{ t('studentPath.stepCount', { count: allSteps.length }) }}
            </v-chip>
          </v-card>

          <div v-if="availableSubjects.length > 1" class="subject-filters mb-5" role="group" :aria-label="t('studentPath.filterBySubject')">
            <v-chip
              :color="selectedSubject === 'ALL' ? 'primary' : undefined"
              :variant="selectedSubject === 'ALL' ? 'flat' : 'tonal'"
              class="filter-chip"
              :aria-pressed="selectedSubject === 'ALL'"
              @click="selectedSubject = 'ALL'"
            >
              {{ t('studentPath.allSubjects', { count: allSteps.length }) }}
            </v-chip>
            <v-chip
              v-for="subject in availableSubjects"
              :key="subject"
              :color="selectedSubject === subject ? 'primary' : undefined"
              :variant="selectedSubject === subject ? 'flat' : 'tonal'"
              class="filter-chip"
              :aria-pressed="selectedSubject === subject"
              @click="selectedSubject = subject"
            >{{ subject }}</v-chip>
          </div>

          <v-card
            v-if="heroStep"
            class="featured-step mb-6"
            color="#e9f0ff"
            variant="flat"
            rounded="xl"
            style="position: relative; min-height: 280px; overflow: hidden; border: 1px solid #d4e1f7; border-radius: 26px !important; background: linear-gradient(120deg, #eef3fc, #e5edfb 58%, #dfe9fa) !important; color: #203653;"
          >
            <v-icon
              aria-hidden="true"
              icon="mdi-map-marker-path"
              size="200"
              style="position: absolute; right: 4%; top: 50%; transform: translateY(-50%); opacity: .1; color: #335b9d; pointer-events: none;"
            />
            <div class="featured-content pa-6 pa-md-8" style="position: relative; z-index: 1; width: min(720px, 78%);">
              <div class="d-flex flex-wrap align-center ga-2 mb-3">
                <v-chip size="small" color="primary" variant="tonal" class="featured-kicker">
                  <v-icon start icon="mdi-map-marker" />{{ t('studentPath.startHere') }}
                </v-chip>
                <v-chip size="small" variant="tonal" :color="heroStep.isTeacherPinned ? 'error' : 'primary'">
                  {{ stepStatusLabel(heroStep) }}
                </v-chip>
              </div>
              <div class="featured-meta">{{ heroStep.subject }}{{ heroStep.gradeLevel ? ` · ${t('studentPath.grade', { grade: heroStep.gradeLevel })}` : '' }}</div>
              <h2 class="featured-title">{{ heroStep.name }}</h2>
              <p class="featured-reason">{{ heroStep.reason }}</p>
              <div v-if="heroStep.masteryScore !== null && heroStep.masteryScore !== undefined" class="featured-mastery mb-4">
                <div class="d-flex align-center justify-space-between text-caption mb-2">
                  <span>{{ t('studentPath.mastery', { score: heroStep.masteryScore }) }}</span>
                </div>
                <v-progress-linear :model-value="heroStep.masteryScore" color="primary" bg-color="#cbd8ed" height="7" rounded />
              </div>
              <div class="featured-actions">
                <v-btn color="primary" variant="flat" rounded="pill" size="large" append-icon="mdi-arrow-right" :to="`/student/learn/${heroStep.kcId}`">
                  {{ t('studentPath.startLearning') }}
                </v-btn>
                <v-btn v-if="!heroStep.isTeacherPinned" color="primary" variant="text" :loading="isDismissing(heroStep.kcId)" :disabled="isDismissing(heroStep.kcId)" @click="dismissStep(heroStep)">
                  {{ t('studentPath.dismiss') }}
                </v-btn>
              </div>
            </div>
          </v-card>

          <section v-if="journeySteps.length" class="journey-section">
            <div class="journey-heading mb-3">
              <div>
                <div class="section-eyebrow">{{ t('studentPath.journeyEyebrow') }}</div>
                <h2 class="journey-title">{{ t('studentPath.journeyTitle') }}</h2>
              </div>
              <span class="journey-count">{{ t('studentPath.stepCount', { count: journeySteps.length + 1 }) }}</span>
            </div>

            <div class="journey-list d-flex flex-column ga-3">
              <div v-for="item in journeySteps" :key="item.step.kcId" class="journey-item">
                <v-card class="journey-card pa-4 pa-md-5" variant="flat" rounded="xl">
                  <div class="journey-card-main">
                    <div class="d-flex flex-wrap align-center ga-2 mb-2">
                      <span class="journey-number">{{ t('studentPath.priorityNumber', { number: item.index + 1 }) }}</span>
                      <v-chip size="x-small" variant="tonal" color="primary">{{ item.step.subject }}</v-chip>
                      <v-chip size="x-small" variant="tonal" :color="item.step.isTeacherPinned ? 'error' : 'secondary'">{{ stepStatusLabel(item.step) }}</v-chip>
                    </div>
                    <h3 class="journey-card-title">{{ item.step.name }}</h3>
                    <p class="journey-card-reason mb-0">{{ item.step.reason }}</p>
                    <v-alert v-if="item.step.softNote" type="info" variant="tonal" density="compact" rounded="lg" class="mt-3 mb-0 text-body-2">
                      {{ item.step.softNote }}
                    </v-alert>
                    <div v-if="item.step.masteryScore !== null && item.step.masteryScore !== undefined" class="journey-mastery mt-3">
                      <div class="text-caption mb-1">{{ t('studentPath.mastery', { score: item.step.masteryScore }) }}</div>
                      <v-progress-linear :model-value="item.step.masteryScore" color="primary" height="5" rounded />
                    </div>
                  </div>
                  <div class="journey-actions">
                    <v-btn v-if="!item.step.isTeacherPinned" variant="text" color="medium-emphasis" size="small" :loading="isDismissing(item.step.kcId)" :disabled="isDismissing(item.step.kcId)" @click="dismissStep(item.step)">
                      {{ t('studentPath.dismiss') }}
                    </v-btn>
                    <v-btn color="primary" variant="tonal" rounded="pill" append-icon="mdi-arrow-right" :to="`/student/learn/${item.step.kcId}`">
                      {{ t('studentPath.startLearning') }}
                    </v-btn>
                  </div>
                </v-card>
              </div>
            </div>
          </section>

          <div v-if="selectedSubject === 'ALL' && allSteps.length > topSteps.length" class="text-center mt-6">
            <v-btn variant="outlined" color="primary" rounded="pill" class="bg-white px-6" :append-icon="showAll ? 'mdi-chevron-up' : 'mdi-chevron-down'" @click="showAll = !showAll">
              {{ showAll ? t('studentPath.collapse') : t('studentPath.showMore', { count: allSteps.length - topSteps.length }) }}
            </v-btn>
          </div>
        </template>
      </v-container>
    </v-main>
  </v-layout>
</template>

<script setup>
import { computed, onMounted, ref } from 'vue';
import { useI18n } from 'vue-i18n';
import AppHeader from '../../components/shared/AppHeader.vue';
import StudentSidebar from '../../components/shared/StudentSidebar.vue';
import { kcService } from '../../services/kc.service';

const { t } = useI18n();
const loading = ref(false);
const error = ref('');
const enabled = ref(true);
const topSteps = ref([]);
const allSteps = ref([]);
const showAll = ref(false);
const selectedSubject = ref('ALL');
const dismissingIds = ref(new Set());

const availableSubjects = computed(() => [...new Set(allSteps.value.map((step) => step.subject).filter(Boolean))]);
const filteredSteps = computed(() => selectedSubject.value === 'ALL'
  ? allSteps.value
  : allSteps.value.filter((step) => step.subject === selectedSubject.value));
const displayedSteps = computed(() => {
  if (selectedSubject.value !== 'ALL') return filteredSteps.value;
  return showAll.value ? allSteps.value : topSteps.value;
});
const heroStep = computed(() => displayedSteps.value[0] || null);
const journeySteps = computed(() => displayedSteps.value.slice(1).map((step, index) => ({ step, index: index + 1 })));

function stepStatusLabel(step) {
  if (step.isTeacherPinned) return t('studentPath.teacherAssigned');
  const labels = {
    WEAK_KC: 'studentPath.needsReview',
    STALE_REVIEW: 'studentPath.reviewDue',
    NEW_KC: 'studentPath.newTopic',
    SOFT_PREREQ: 'studentPath.foundationFirst',
  };
  return t(labels[step.source] || 'studentPath.next');
}

function isDismissing(kcId) {
  return dismissingIds.value.has(kcId);
}

async function loadPath() {
  loading.value = true;
  error.value = '';
  try {
    const data = await kcService.getStudentPath();
    enabled.value = data.enabled !== false;
    topSteps.value = data.topSteps || [];
    allSteps.value = data.allSteps || [];
  } catch (err) {
    error.value = err?.response?.data?.message || t('studentPath.loadError');
  } finally {
    loading.value = false;
  }
}

async function dismissStep(step) {
  if (isDismissing(step.kcId)) return;
  const pending = new Set(dismissingIds.value);
  pending.add(step.kcId);
  dismissingIds.value = pending;
  try {
    await kcService.recordPathEvent(step.kcId, 'DISMISS');
    topSteps.value = topSteps.value.filter((item) => item.kcId !== step.kcId);
    allSteps.value = allSteps.value.filter((item) => item.kcId !== step.kcId);
  } catch {
    error.value = t('studentPath.dismissError');
  } finally {
    const next = new Set(dismissingIds.value);
    next.delete(step.kcId);
    dismissingIds.value = next;
  }
}

onMounted(loadPath);
</script>

<style scoped>
.path-page { min-height: 100%; background: #f3f6fb; color: #17243b; }
.path-container { max-width: 1120px; }
.path-logo-box { display: grid; width: 46px; height: 46px; place-items: center; border: 1px solid #dce8ff; border-radius: 15px; background: #eaf1ff; }
.path-title { color: #17243b; font-size: 1.55rem; font-weight: 750; letter-spacing: -.035em; }
.path-subtitle { max-width: 620px; color: #687791; font-size: .93rem; }
.path-intro { border: 1px solid #e3e9f2; background: rgba(255,255,255,.94); color: #263750; }
.path-intro p { color: #718099; line-height: 1.55; }
.path-intro-icon { display: grid; width: 42px; height: 42px; flex: 0 0 42px; place-items: center; border-radius: 13px; background: #edf3ff; color: #3568cf; }
.step-count { flex: 0 0 auto; }
.subject-filters { display: flex; flex-wrap: wrap; gap: 8px; }
.filter-chip { min-height: 44px; cursor: pointer; font-weight: 650; }
.featured-step { box-shadow: 0 10px 26px rgba(41, 69, 112, .08); }
.featured-content { max-width: 760px; }
.featured-kicker { font-weight: 750; }
.featured-meta { color: #536783; font-size: .9rem; font-weight: 650; }
.featured-title { margin: 6px 0 7px; font-size: clamp(1.45rem, 3vw, 2rem); font-weight: 750; letter-spacing: -.035em; line-height: 1.2; }
.featured-reason { max-width: 590px; margin: 0 0 16px; color: #536783; line-height: 1.55; }
.featured-mastery { max-width: 400px; color: #536783; }
.featured-actions { display: flex; flex-wrap: wrap; align-items: center; gap: 7px; }
.journey-heading { display: flex; align-items: end; justify-content: space-between; gap: 12px; }
.section-eyebrow { margin-bottom: 3px; color: #5275b7; font-size: .72rem; font-weight: 800; letter-spacing: .11em; text-transform: uppercase; }
.journey-title { margin: 0; color: #1b2940; font-size: 1.2rem; font-weight: 750; letter-spacing: -.02em; }
.journey-count { padding-bottom: 2px; color: #8290a5; font-size: .8rem; font-weight: 650; }
.journey-list { position: relative; }
.journey-card { display: flex; align-items: center; justify-content: space-between; gap: 18px; border: 1px solid #e2e8f1 !important; border-radius: 18px !important; background: #fff !important; box-shadow: 0 3px 10px rgba(33, 50, 76, .035) !important; }
.journey-card-main { min-width: 0; }
.journey-number { color: #7d8ca3; font-size: .74rem; font-weight: 750; }
.journey-card-title { margin: 0 0 4px; color: #22324a; font-size: 1rem; font-weight: 700; line-height: 1.4; }
.journey-card-reason { color: #65748c; font-size: 1rem; line-height: 1.5; }
.journey-mastery { max-width: 360px; color: #718099; }
.journey-actions { display: flex; flex: 0 0 auto; align-items: center; gap: 3px; }
.empty-card { border: 1px solid #e2e8f1; border-radius: 22px; background: #fff; }
.empty-illustration { display: inline-grid; width: 76px; height: 76px; place-items: center; border-radius: 24px; background: #edf3ff; }
.empty-copy { max-width: 460px; margin-inline: auto; color: #718099; line-height: 1.6; }
@media (max-width: 700px) {
  .path-title { font-size: 1.32rem; }
  .path-header { align-items: flex-start !important; }
  .path-header > .v-btn { margin-left: 58px; }
  .path-intro { align-items: flex-start; }
  .step-count { display: none; }
  .featured-content { width: 100% !important; }
  .featured-reason { font-size: .9rem; }
  .journey-card { display: block; padding: 14px !important; }
  .journey-actions { justify-content: flex-start; flex-wrap: wrap; margin-top: 12px; }
  .path-intro p { font-size: 1rem !important; }
  .featured-reason { font-size: 1rem; }
}
</style>
