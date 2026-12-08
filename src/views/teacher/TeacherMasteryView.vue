<template>
  <v-layout class="mastery-page min-vh-100">
    <AppHeader />
    <TeacherSidebar />
    <v-main class="pb-16">
      <v-container class="mastery-container py-6 py-md-8 px-4 px-md-8" fluid>
        <header class="mastery-hero mb-6">
          <div class="mastery-hero-copy">
            <div class="eyebrow">{{ t("teacherMastery.eyebrow") }}</div>
            <h1>{{ t("teacherMastery.title") }}</h1>
            <p>{{ t("teacherMastery.subtitle") }}</p>
          </div>
          <div class="mastery-controls">
            <v-select
              v-model="selectedClassId"
              :items="classes"
              item-title="name"
              item-value="id"
              :label="t('teacherMastery.selectClass')"
              prepend-inner-icon="mdi-account-group-outline"
              variant="outlined"
              density="comfortable"
              hide-details
              :disabled="classesLoading || classes.length === 0"
              class="class-select"
              @update:model-value="loadClassDashboard"
            />
            <v-btn
              color="primary"
              variant="flat"
              prepend-icon="mdi-link-variant"
              :disabled="!dashboard?.kcSummary?.length"
              @click="openAttachDialog"
            >
              {{ t("teacherMastery.attachKnowledge") }}
            </v-btn>
          </div>
        </header>

        <v-alert v-if="error" type="error" variant="tonal" class="mb-5" closable>
          {{ error }}
        </v-alert>

        <section v-if="classesLoading || loading" class="loading-panel">
          <v-progress-circular indeterminate color="primary" />
          <span>{{ t("teacherMastery.loading") }}</span>
        </section>

        <section v-else-if="classes.length === 0" class="empty-panel">
          <div class="empty-icon"><v-icon icon="mdi-account-group-outline" size="28" /></div>
          <h2>{{ t("teacherMastery.noClasses") }}</h2>
          <p>{{ t("teacherMastery.noClassesHint") }}</p>
          <v-btn to="/classes" variant="tonal" color="primary" prepend-icon="mdi-arrow-right">
            {{ t("teacherMastery.openClasses") }}
          </v-btn>
        </section>

        <template v-else-if="dashboard">
          <div class="class-context mb-5">
            <div>
              <span class="context-label">{{ t("teacherMastery.viewing") }}</span>
              <strong>{{ dashboard.classInfo.name }}</strong>
              <span v-if="dashboard.classInfo.gradeLevel" class="context-grade">
                {{ t("teacherMastery.grade", { grade: dashboard.classInfo.gradeLevel }) }}
              </span>
            </div>
            <span class="updated-note">
              <v-icon icon="mdi-chart-timeline-variant" size="17" />
              {{ t("teacherMastery.updatedNote") }}
            </span>
          </div>

          <section class="summary-grid mb-6" :aria-label="t('teacherMastery.summaryAria')">
            <v-card v-for="metric in summaryMetrics" :key="metric.label" class="summary-card" rounded="xl" variant="flat">
              <div class="summary-icon" :class="`summary-icon--${metric.tone}`">
                <v-icon :icon="metric.icon" size="21" />
              </div>
              <div class="summary-copy">
                <span>{{ metric.label }}</span>
                <strong>{{ metric.value }}</strong>
              </div>
            </v-card>
          </section>

          <v-card class="content-card mb-6" rounded="xl" variant="flat">
            <div class="section-heading">
              <div>
                <h2>{{ t("teacherMastery.knowledgeSummary") }}</h2>
                <p>{{ t("teacherMastery.completionOverStudents", { count: dashboard.classInfo.studentCount }) }}</p>
              </div>
              <v-chip size="small" variant="tonal" color="primary">
                {{ t("teacherMastery.contentCount", { count: dashboard.kcSummary.length }) }}
              </v-chip>
            </div>

            <div v-if="dashboard.kcSummary.length" class="table-scroll">
              <v-table class="mastery-table" density="comfortable">
                <thead>
                  <tr>
                    <th>{{ t("teacherMastery.knowledge") }}</th>
                    <th class="text-center">{{ t("teacherMastery.needsReview") }}</th>
                    <th class="text-center">{{ t("teacherMastery.passing") }}</th>
                    <th class="text-center">{{ t("teacherMastery.mastered") }}</th>
                    <th class="text-center">{{ t("teacherMastery.insufficientData") }}</th>
                    <th class="text-right">{{ t("teacherMastery.averageScore") }}</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="kc in dashboard.kcSummary" :key="kc.kcId">
                    <td class="knowledge-cell">
                      <strong>{{ kc.name }}</strong>
                      <span>{{ kc.subject }}<template v-if="kc.gradeLevel"> · {{ t("teacherMastery.grade", { grade: kc.gradeLevel }) }}</template> · {{ kc.code }}</span>
                    </td>
                    <td class="text-center"><v-chip size="small" color="warning" variant="tonal">{{ kc.needsReviewCount }}</v-chip></td>
                    <td class="text-center"><v-chip size="small" color="primary" variant="tonal">{{ kc.passingCount }}</v-chip></td>
                    <td class="text-center"><v-chip size="small" color="success" variant="tonal">{{ kc.masteredCount }}</v-chip></td>
                    <td class="text-center"><span class="muted-count">{{ kc.insufficientDataCount + kc.lowConfidenceCount }}</span></td>
                    <td class="score-cell">
                      <template v-if="kc.avgMasteryScore !== null">
                        <div class="score-value">{{ kc.avgMasteryScore }}%</div>
                        <v-progress-linear :model-value="kc.avgMasteryScore" color="primary" bg-color="blue-lighten-5" rounded height="6" />
                      </template>
                      <span v-else class="muted-count">{{ t("teacherMastery.noData") }}</span>
                    </td>
                  </tr>
                </tbody>
              </v-table>
            </div>
            <div v-else class="section-empty">
              <div class="empty-icon empty-icon--small"><v-icon icon="mdi-brain" size="23" /></div>
              <div>
                <strong>{{ t("teacherMastery.noKnowledge") }}</strong>
                <p>{{ t("teacherMastery.configureKnowledge") }}</p>
              </div>
              <v-btn v-if="isAdmin" to="/admin/kc" color="primary" variant="tonal" append-icon="mdi-arrow-right">
                {{ t("teacherMastery.manageKnowledge") }}
              </v-btn>
            </div>
          </v-card>

          <v-card class="content-card" rounded="xl" variant="flat">
            <div class="section-heading student-heading">
              <div>
                <h2>{{ t("teacherMastery.studentsInClass") }}</h2>
                <p>{{ t("teacherMastery.chooseStudentHint") }}</p>
              </div>
              <v-chip size="small" color="secondary" variant="tonal">
                {{ t("teacherMastery.studentCount", { count: dashboard.students.length }) }}
              </v-chip>
            </div>

            <div v-if="dashboard.students.length" class="student-list">
              <button
                v-for="student in dashboard.students"
                :key="student.id"
                type="button"
                class="student-row"
                @click="openStudentDetail(student)"
              >
                <v-avatar color="blue-lighten-5" class="student-avatar">
                  <span>{{ initials(student.fullName) }}</span>
                </v-avatar>
                <span class="student-copy">
                  <strong>{{ student.fullName }}</strong>
                  <small>{{ student.email }}</small>
                </span>
                <span class="student-action">{{ t("teacherMastery.viewProgress") }} <v-icon icon="mdi-arrow-right" size="18" /></span>
              </button>
            </div>
            <div v-else class="section-empty section-empty--center">
              <v-icon icon="mdi-account-multiple-outline" size="26" />
              <span>{{ t("teacherMastery.noStudents") }}</span>
            </div>
          </v-card>
        </template>
      </v-container>
    </v-main>
  </v-layout>

  <v-dialog v-model="attachDialog" max-width="520">
    <v-card rounded="xl">
      <div class="dialog-heading">
        <div class="dialog-icon"><v-icon icon="mdi-link-variant" /></div>
        <div><h2>{{ t("teacherMastery.attachKnowledge") }}</h2><p>{{ t("teacherMastery.attachSubtitle") }}</p></div>
      </div>
      <v-card-text class="dialog-fields">
        <v-btn-toggle v-model="attachTargetType" mandatory color="primary" divided class="target-toggle">
          <v-btn value="lesson" prepend-icon="mdi-book-open-page-variant">{{ t("teacherMastery.lesson") }}</v-btn>
          <v-btn value="question" prepend-icon="mdi-comment-question-outline">{{ t("teacherMastery.question") }}</v-btn>
        </v-btn-toggle>
        <v-text-field
          v-model.number="attachTargetId"
          :label="t(attachTargetType === 'lesson' ? 'teacherMastery.lessonId' : 'teacherMastery.questionId')"
          type="number"
          min="1"
          prepend-inner-icon="mdi-pound"
          :hint="t('teacherMastery.targetIdHint')"
          persistent-hint
          variant="outlined"
        />
        <v-select
          v-model="attachKcIds"
          :items="kcs"
          item-title="name"
          item-value="id"
          :label="t('teacherMastery.selectKnowledge')"
          multiple
          chips
          closable-chips
          prepend-inner-icon="mdi-brain"
          variant="outlined"
          :loading="kcsLoading"
        />
      </v-card-text>
      <v-card-actions class="px-6 pb-5">
        <v-spacer />
        <v-btn variant="text" @click="attachDialog = false">{{ t("teacherMastery.close") }}</v-btn>
        <v-btn color="primary" variant="flat" :loading="attaching" :disabled="!attachTargetId || !attachKcIds.length" @click="submitAttach">
          {{ t("teacherMastery.saveLink") }}
        </v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>

  <v-dialog v-model="studentDialog" max-width="640">
    <v-card rounded="xl">
      <div class="dialog-heading">
        <v-avatar color="blue-lighten-5" class="student-avatar"><span>{{ initials(studentDetail?.student?.fullName) }}</span></v-avatar>
        <div class="flex-grow-1">
          <h2>{{ studentDetail?.student?.fullName || t("teacherMastery.studentProgress") }}</h2>
          <p>{{ studentDetail?.student?.email || t("teacherMastery.studentDetailSubtitle") }}</p>
        </div>
        <v-btn icon="mdi-close" variant="text" :aria-label="t('teacherMastery.close')" @click="studentDialog = false" />
      </div>
      <v-divider />
      <v-card-text class="student-detail-content">
        <v-progress-linear v-if="studentLoading" indeterminate color="primary" />
        <div v-else-if="studentDetail?.items?.length" class="detail-list">
          <div v-for="kc in studentDetail.items" :key="kc.kcId" class="detail-row">
            <div class="detail-copy"><strong>{{ kc.name }}</strong><span>{{ t("teacherMastery.attemptCount", { count: kc.attemptCount }) }}</span></div>
            <div class="detail-score">
              <v-chip size="small" :color="statusColor(kc)" variant="tonal">{{ statusLabel(kc) }}</v-chip>
              <span v-if="kc.masteryScore !== null">{{ kc.masteryScore }}%</span>
            </div>
            <v-progress-linear :model-value="kc.masteryScore ?? 0" :color="statusColor(kc)" bg-color="blue-lighten-5" rounded height="6" />
          </div>
        </div>
        <div v-else class="section-empty section-empty--center">
          <v-icon icon="mdi-chart-box-outline" size="26" />
          <span>{{ t("teacherMastery.noStudentData") }}</span>
        </div>
      </v-card-text>
    </v-card>
  </v-dialog>
</template>

<script setup>
import { computed, onMounted, ref } from 'vue';
import { useI18n } from 'vue-i18n';
import { useAuthStore } from '../../stores/auth';
import AppHeader from '../../components/shared/AppHeader.vue';
import TeacherSidebar from '../../components/shared/TeacherSidebar.vue';
import api from '../../services/api';
import { kcService } from '../../services/kc.service';

const authStore = useAuthStore();
const { t, locale } = useI18n();
const isAdmin = computed(() => authStore.user?.role === 'ADMIN');
const classes = ref([]);
const selectedClassId = ref(null);
const classesLoading = ref(true);
const loading = ref(false);
const error = ref('');
const dashboard = ref(null);

const studentDialog = ref(false);
const studentLoading = ref(false);
const studentDetail = ref(null);

const attachDialog = ref(false);
const attaching = ref(false);
const kcsLoading = ref(false);
const attachTargetType = ref('lesson');
const attachTargetId = ref(null);
const attachKcIds = ref([]);
const kcs = ref([]);

const summaryMetrics = computed(() => {
  if (!dashboard.value) return [];
  const knowledge = dashboard.value.kcSummary;
  return [
    { label: t('teacherMastery.studentCountLabel'), value: dashboard.value.classInfo.studentCount, icon: 'mdi-account-multiple-outline', tone: 'blue' },
    { label: t('teacherMastery.contentLabel'), value: knowledge.length, icon: 'mdi-brain', tone: 'purple' },
    { label: t('teacherMastery.needsReviewLabel'), value: knowledge.reduce((sum, item) => sum + item.needsReviewCount, 0), icon: 'mdi-refresh', tone: 'amber' },
    { label: t('teacherMastery.masteredLabel'), value: knowledge.reduce((sum, item) => sum + item.masteredCount, 0), icon: 'mdi-check-circle-outline', tone: 'green' },
  ];
});

function initials(name = '') {
  return name.split(/\s+/).filter(Boolean).slice(-2).map((part) => part[0]).join('').toLocaleUpperCase(locale.value);
}

function statusLabel(kc) {
  if (kc.confidenceLevel === 'INSUFFICIENT_DATA') return t('teacherMastery.statusInsufficient');
  if (kc.confidenceLevel === 'LOW_CONFIDENCE') return t('teacherMastery.statusLowConfidence');
  if (kc.classification === 'MASTERED') return t('teacherMastery.statusMastered');
  if (kc.classification === 'PASSING') return t('teacherMastery.statusPassing');
  return t('teacherMastery.statusNeedsReview');
}

function statusColor(kc) {
  if (kc.confidenceLevel === 'INSUFFICIENT_DATA') return 'grey';
  if (kc.confidenceLevel === 'LOW_CONFIDENCE') return 'info';
  if (kc.classification === 'MASTERED') return 'success';
  if (kc.classification === 'PASSING') return 'primary';
  return 'warning';
}

async function openAttachDialog() {
  attachDialog.value = true;
  if (kcs.value.length || kcsLoading.value) return;
  kcsLoading.value = true;
  try {
    kcs.value = await kcService.listKcs();
  } catch (err) {
    error.value = err?.message || t('teacherMastery.loadKnowledgeError');
  } finally {
    kcsLoading.value = false;
  }
}

async function submitAttach() {
  if (!attachTargetId.value || !attachKcIds.value.length) return;
  attaching.value = true;
  error.value = '';
  try {
    const payload = attachKcIds.value.map((kcId) => ({ kcId }));
    if (attachTargetType.value === 'lesson') {
      await kcService.attachToLesson(attachTargetId.value, payload);
    } else {
      await kcService.attachToQuestion(attachTargetId.value, payload);
    }
    attachDialog.value = false;
    attachTargetId.value = null;
    attachKcIds.value = [];
    await loadClassDashboard();
  } catch (err) {
    error.value = err?.message || t('teacherMastery.attachError');
  } finally {
    attaching.value = false;
  }
}

async function loadClasses() {
  classesLoading.value = true;
  error.value = '';
  try {
    const result = await api.get('/classes/mine');
    classes.value = Array.isArray(result?.classes) ? result.classes : [];
    selectedClassId.value = classes.value[0]?.id ?? null;
    if (selectedClassId.value) await loadClassDashboard();
  } catch (err) {
    error.value = err?.message || t('teacherMastery.loadClassesError');
  } finally {
    classesLoading.value = false;
  }
}

async function loadClassDashboard() {
  if (!selectedClassId.value) return;
  loading.value = true;
  error.value = '';
  try {
    dashboard.value = await kcService.getTeacherClassDashboard(selectedClassId.value);
  } catch (err) {
    error.value = err?.message || t('teacherMastery.loadDashboardError');
    dashboard.value = null;
  } finally {
    loading.value = false;
  }
}

async function openStudentDetail(student) {
  studentDialog.value = true;
  studentLoading.value = true;
  studentDetail.value = null;
  try {
    studentDetail.value = await kcService.getTeacherStudentDetail(selectedClassId.value, student.id);
  } catch (err) {
    error.value = err?.message || t('teacherMastery.loadStudentError');
  } finally {
    studentLoading.value = false;
  }
}

onMounted(loadClasses);
</script>

<style scoped>
.mastery-page {
  background: #f4f8ff;
}

.mastery-container {
  max-width: 1360px;
}

.mastery-hero {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 24px;
  padding: 8px 0 24px;
  border-bottom: 1px solid #e3ebf7;
}

.eyebrow,
.context-label {
  color: #347cf5;
  font-size: 0.74rem;
  font-weight: 800;
  letter-spacing: 0.08em;
  text-transform: uppercase;
}

.mastery-hero h1 {
  margin: 5px 0 6px;
  color: #1e2c43;
  font-size: clamp(1.55rem, 3vw, 2rem);
  line-height: 1.2;
}

.mastery-hero p,
.section-heading p,
.section-empty p,
.dialog-heading p {
  margin: 0;
  color: #75839a;
}

.mastery-controls {
  display: flex;
  align-items: center;
  gap: 12px;
}

.class-select {
  width: 250px;
}

.class-context {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
}

.class-context > div {
  display: flex;
  align-items: baseline;
  flex-wrap: wrap;
  gap: 10px;
}

.class-context strong {
  color: #26364e;
  font-size: 1.12rem;
}

.context-grade,
.updated-note {
  color: #75839a;
  font-size: 0.86rem;
}

.updated-note {
  display: inline-flex;
  align-items: center;
  gap: 6px;
}

.summary-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 14px;
}

.summary-card {
  display: flex;
  align-items: center;
  gap: 13px;
  padding: 18px;
  border: 1px solid #e3ebf7;
  background: #fff;
}

.summary-icon,
.empty-icon,
.dialog-icon {
  display: grid;
  flex: none;
  place-items: center;
  width: 46px;
  height: 46px;
  border-radius: 14px;
}

.summary-icon--blue { color: #347cf5; background: #e9f1ff; }
.summary-icon--purple { color: #7953c7; background: #f0eaff; }
.summary-icon--amber { color: #a56800; background: #fff3d7; }
.summary-icon--green { color: #14815e; background: #e3f7ef; }

.summary-copy {
  display: grid;
  gap: 3px;
}

.summary-copy span {
  color: #75839a;
  font-size: 0.82rem;
}

.summary-copy strong {
  color: #26364e;
  font-size: 1.45rem;
  line-height: 1.1;
}

.content-card {
  overflow: hidden;
  border: 1px solid #e3ebf7;
  background: #fff;
}

.section-heading {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  padding: 20px 22px;
  border-bottom: 1px solid #edf2f8;
}

.section-heading h2,
.dialog-heading h2 {
  margin: 0;
  color: #25354d;
  font-size: 1.08rem;
}

.section-heading p {
  margin-top: 4px;
  font-size: 0.86rem;
}

.mastery-table :deep(th) {
  height: 46px !important;
  color: #75839a !important;
  background: #fbfcff;
  font-size: 0.72rem !important;
  font-weight: 700 !important;
  letter-spacing: 0.04em;
  text-transform: uppercase;
  white-space: nowrap;
}

.mastery-table :deep(td) {
  height: 68px !important;
  border-bottom-color: #edf2f8 !important;
}

.knowledge-cell strong,
.knowledge-cell span {
  display: block;
}

.knowledge-cell strong {
  color: #26364e;
  font-weight: 650;
}

.knowledge-cell span,
.muted-count {
  color: #8a96a8;
  font-size: 0.78rem;
}

.score-cell {
  width: 156px;
  text-align: right;
}

.score-cell :deep(.v-progress-linear) {
  margin-top: 5px;
}

.score-value {
  color: #26364e;
  font-size: 0.84rem;
  font-weight: 700;
}

.section-empty {
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 24px;
}

.section-empty strong {
  color: #334155;
}

.section-empty p {
  margin-top: 3px;
  font-size: 0.86rem;
}

.empty-icon {
  color: #347cf5;
  background: #e9f1ff;
}

.empty-icon--small {
  width: 42px;
  height: 42px;
}

.section-empty > .v-btn {
  margin-left: auto;
}

.student-list {
  padding: 4px 22px;
}

.student-row {
  display: flex;
  align-items: center;
  width: 100%;
  gap: 13px;
  padding: 14px 4px;
  border: 0;
  border-bottom: 1px solid #edf2f8;
  background: transparent;
  color: inherit;
  text-align: left;
  cursor: pointer;
}

.student-row:last-child { border-bottom: 0; }
.student-row:hover .student-action { color: #155fc8; }
.student-row:focus-visible { outline: 2px solid #347cf5; outline-offset: 2px; border-radius: 8px; }

.student-avatar {
  color: #347cf5;
  font-size: 0.85rem;
  font-weight: 750;
}

.student-copy {
  display: grid;
  min-width: 0;
  gap: 3px;
}

.student-copy strong {
  overflow: hidden;
  color: #26364e;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.student-copy small {
  overflow: hidden;
  color: #8a96a8;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.student-action {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  margin-left: auto;
  color: #26729b;
  font-size: 0.88rem;
  font-weight: 650;
  white-space: nowrap;
}

.loading-panel,
.empty-panel {
  display: flex;
  align-items: center;
  flex-direction: column;
  justify-content: center;
  min-height: 280px;
  gap: 12px;
  padding: 32px;
  border: 1px solid #e3ebf7;
  border-radius: 20px;
  background: #fff;
  text-align: center;
}

.loading-panel { flex-direction: row; color: #64748b; }
.empty-panel h2 { margin: 0; color: #26364e; font-size: 1.15rem; }
.empty-panel p { margin: -6px 0 6px; color: #75839a; }
.dialog-heading { display: flex; align-items: center; gap: 14px; padding: 24px 24px 16px; }
.dialog-icon { color: #347cf5; background: #e9f1ff; }
.dialog-heading p { margin-top: 3px; font-size: 0.86rem; }
.dialog-fields { display: grid; gap: 18px; padding-top: 8px; }
.target-toggle { justify-self: start; }
.student-detail-content { min-height: 120px; padding: 18px 24px 24px; }
.detail-list { display: grid; gap: 18px; }
.detail-row { display: grid; grid-template-columns: minmax(0, 1fr) auto; gap: 8px 16px; }
.detail-copy { display: grid; gap: 3px; }
.detail-copy strong { color: #26364e; }
.detail-copy span { color: #8a96a8; font-size: 0.78rem; }
.detail-score { display: flex; align-items: center; gap: 9px; color: #526176; font-size: 0.86rem; }
.detail-row :deep(.v-progress-linear) { grid-column: 1 / -1; }
.section-empty--center { justify-content: center; color: #75839a; }

@media (max-width: 900px) {
  .summary-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  .mastery-hero { align-items: stretch; flex-direction: column; }
  .mastery-controls { justify-content: space-between; }
  .class-select { flex: 1; }
}

@media (max-width: 600px) {
  .mastery-controls { align-items: stretch; flex-direction: column; }
  .class-select { width: 100%; }
  .mastery-controls .v-btn { align-self: flex-start; }
  .class-context { align-items: flex-start; flex-direction: column; gap: 6px; }
  .summary-grid { gap: 9px; }
  .summary-card { gap: 9px; padding: 13px; }
  .summary-icon { width: 38px; height: 38px; }
  .summary-copy span { font-size: 0.72rem; }
  .summary-copy strong { font-size: 1.2rem; }
  .section-heading { align-items: flex-start; padding: 17px; }
  .student-list { padding-inline: 15px; }
  .student-action { font-size: 0; }
  .student-action .v-icon { font-size: 20px; }
  .section-empty { align-items: flex-start; flex-wrap: wrap; padding: 18px; }
  .section-empty > .v-btn { margin-left: 58px; }
  .table-scroll { overflow-x: auto; }
  .mastery-table { min-width: 820px; }
}
</style>
