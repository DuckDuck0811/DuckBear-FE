<template>
  <v-layout class="min-vh-100" style="background-color: #f4f8ff">
    <AppHeader />
    <TeacherSidebar />
    <StudentSidebar />

    <v-main class="pb-16" style="background-color: #f4f8ff">
      <!-- Thanh tiến độ đọc cố định ở đầu vùng nội dung -->
      <div
        v-if="lesson && lesson.content"
        class="reading-progress-bar-wrap"
        role="progressbar"
        :aria-label="t('library.reading.progressLabel')"
        :aria-valuenow="readingPercent"
        aria-valuemin="0"
        aria-valuemax="100"
      >
        <div
          class="reading-progress-bar-fill"
          :style="{ width: `${readingPercent}%` }"
        />
      </div>

      <v-progress-linear
        v-if="isLoading"
        indeterminate
        color="primary"
        height="3"
      />

      <v-container class="py-6 px-4 px-md-8" style="max-width: 1120px">
        <div class="lesson-layout-grid">
          <div class="lesson-main-column">
        <!-- Top Breadcrumbs & Điều hướng trên cùng -->
        <div
          class="lesson-navigation d-flex flex-column flex-sm-row justify-space-between align-start align-sm-center ga-3 mb-4"
        >
          <v-breadcrumbs
            :items="breadcrumbItems"
            class="lesson-breadcrumbs pa-0 text-caption font-weight-bold"
          >
            <template #divider>
              <v-icon icon="mdi-chevron-right" size="14" color="secondary" />
            </template>
            <template #title="{ item }">
              <span
                class="lesson-crumb-label"
                :class="[
                  item.kind ? `lesson-crumb-${item.kind}` : '',
                  {
                    'text-primary font-weight-black': item.disabled,
                    'text-secondary hover-link': !item.disabled,
                  },
                ]"
                :title="item.title"
              >
                {{ item.title }}
              </span>
            </template>
          </v-breadcrumbs>

          <!-- Menu Danh sách bài học trong chương (Quick Chapter Switcher) -->
          <v-menu v-if="chapterLessons.length > 1" location="bottom end">
            <template #activator="{ props }">
              <v-btn
                v-bind="props"
                variant="tonal"
                color="primary"
                rounded="pill"
                size="small"
                prepend-icon="mdi-format-list-bulleted"
                append-icon="mdi-chevron-down"
                class="font-weight-bold text-none"
              >
                {{
                  t("lesson.chapterContents", {
                    current: currentLessonIndex + 1,
                    total: chapterLessons.length,
                  })
                }}
              </v-btn>
            </template>
            <v-card
              class="rounded-xl pa-2"
              min-width="280"
              max-width="360"
              elevation="4"
            >
              <div
                class="text-caption font-weight-black text-secondary px-3 py-2 border-b"
              >
                {{ t("lesson.chapterLessonList") }}
              </div>
              <v-list density="compact" class="pa-1">
                <v-list-item
                  v-for="(item, idx) in chapterLessons"
                  :key="item.id"
                  rounded="lg"
                  :active="item.id === Number(lessonId)"
                  color="primary"
                  class="mb-1"
                  @click="goToLesson(item.id)"
                >
                  <template #prepend>
                    <v-avatar
                      size="24"
                      :color="
                        item.id === Number(lessonId)
                          ? 'primary'
                          : 'grey-lighten-3'
                      "
                      class="mr-2 text-caption font-weight-bold"
                    >
                      {{ idx + 1 }}
                    </v-avatar>
                  </template>
                  <v-list-item-title class="text-body-2 font-weight-medium">
                    {{ item.title }}
                  </v-list-item-title>
                </v-list-item>
              </v-list>
            </v-card>
          </v-menu>
        </div>

        <!-- Trạng thái không tìm thấy bài học -->
        <v-card
          v-if="!isLoading && !lesson"
          class="rounded-xl pa-10 text-center bg-white"
          elevation="0"
          style="border: 1px solid #e4ecf7"
        >
          <DuckBearMascot :size="90" mood="empty" class="mb-4" />
          <h2 class="text-h5 font-weight-black text-primary mb-2">
            {{ t("lesson.notFoundTitle") }}
          </h2>
          <p class="text-body-2 text-secondary mb-6">
            {{ t("lesson.notFoundBody") }}
          </p>
          <v-btn
            color="primary"
            rounded="pill"
            class="btn-shub-primary px-6 font-weight-bold"
            @click="goBack"
          >
            {{ t("lesson.back") }}
          </v-btn>
        </v-card>

        <!-- Thẻ Bài Học SHub Classroom Cao Cấp -->
        <div v-else-if="lesson" class="fade-in-up">
          <!-- Main Hero Card: Tiêu đề + Toolbar hỗ trợ học tập -->
          <v-card
            class="rounded-xl pa-6 pa-md-8 bg-white lesson-hero-card mb-6"
            elevation="0"
          >
            <!-- Header bài giảng -->
            <div
              class="d-flex flex-column flex-sm-row justify-space-between align-start align-sm-center ga-4 mb-4"
            >
              <div>
                <div class="d-flex align-center ga-2 mb-2">
                  <v-chip
                    color="primary"
                    size="small"
                    variant="flat"
                    class="font-weight-black"
                  >
                    {{
                      t("lesson.number", {
                        number: lesson.orderIndex ?? currentLessonIndex + 1,
                      })
                    }}
                  </v-chip>
                  <span class="text-caption text-secondary font-weight-bold">
                    {{
                      bookTitle ? `${bookTitle.toUpperCase()} · ` : ""
                    }}DUCKBEAR CLASSROOM
                  </span>
                </div>
                <h1 class="text-h4 font-weight-black text-primary mb-1">
                  {{ lesson.title }}
                </h1>
                <p v-if="chapterTitle" class="text-body-2 text-secondary mb-0">
                  <v-icon icon="mdi-bookmark-outline" size="16" class="mr-1" />
                  {{ chapterTitle }}
                </p>
              </div>

              <!-- Nút sửa cho Teacher -->
              <v-btn
                v-if="authStore.isTeacher"
                color="primary"
                variant="tonal"
                rounded="pill"
                prepend-icon="mdi-pencil-outline"
                class="font-weight-bold text-none px-4"
                @click="openEditModal"
              >
                Chỉnh sửa bài học
              </v-btn>
            </div>

            <v-divider class="my-4" />

            <!-- THANH CÔNG CỤ HỌC TẬP THÔNG MINH (Smart Learning Toolbar) -->
            <div
              class="d-flex flex-wrap align-center justify-space-between ga-3 pt-1"
            >
              <!-- Nhóm công cụ bên trái: Ước tính thời gian & Mục lục mobile -->
              <div class="d-flex flex-wrap align-center ga-2">
                <!-- Nút Mục lục cho Mobile/Tablet (< 1280px) -->
                <v-btn
                  v-if="tocItems.length > 1"
                  color="primary"
                  variant="tonal"
                  rounded="pill"
                  size="small"
                  prepend-icon="mdi-format-list-bulleted"
                  class="font-weight-bold text-none px-3 d-xl-none"
                  @click="showMobileToc = true"
                >
                  {{ t("library.reading.tocTitle") }}
                </v-btn>

                <!-- Thời gian đọc ước tính -->
                <v-chip
                  variant="outlined"
                  color="secondary"
                  size="small"
                  class="font-weight-medium"
                >
                  <v-icon start icon="mdi-clock-outline" size="14" />
                  ~{{ estimatedMinutes }} phút đọc
                </v-chip>

                <!-- Số lượng câu hỏi luyện tập nếu có -->
                <v-chip
                  v-if="questionCount > 0"
                  color="purple"
                  variant="tonal"
                  size="small"
                  class="font-weight-bold"
                >
                  <v-icon start icon="mdi-help-circle-outline" size="14" />
                  {{ questionCount }} câu hỏi luyện tập
                </v-chip>

                  <!-- Nút tạo bộ thẻ từ bài học (chỉ STUDENT & khi có >= 3 mục từ vựng) -->
                <v-btn
                  v-if="
                    authStore.isStudent &&
                    extractedFlashcards.length >= VOCAB_CONFIG.minCardsForCardView
                  "
                  color="primary"
                  variant="tonal"
                  rounded="pill"
                  size="small"
                  prepend-icon="mdi-cards-outline"
                  class="font-weight-bold text-none px-3"
                  @click="openFlashcardModal"
                >
                  {{ t("flashcards.createFromLessonBtn") }}
                </v-btn>

                <!-- Nút mở ngăn Ghi chú của bài (chỉ STUDENT) -->
                <v-btn
                  v-if="authStore.isStudent"
                  color="warning"
                  variant="tonal"
                  rounded="pill"
                  size="small"
                  prepend-icon="mdi-marker"
                  class="font-weight-bold text-none px-3"
                  @click="showNotesDrawer = true"
                >
                  {{
                    t("library.reading.annotations.lessonNotesBtn", {
                      count: lessonAnnotations.length,
                    })
                  }}
                </v-btn>
              </div>

              <!-- Nhóm công cụ bên phải: Cỡ chữ & Đánh dấu hoàn thành -->
              <div class="d-flex align-center ga-2">
                <!-- Bộ chỉnh cỡ chữ linh hoạt -->
                <div
                  class="font-size-control d-inline-flex align-center rounded-pill pa-1"
                >
                  <span
                    class="text-caption font-weight-bold px-2 text-secondary"
                    >{{ t("lesson.fontSize") }}</span
                  >
                  <button
                    type="button"
                    class="font-size-btn"
                    :class="{ active: fontSize === 'sm' }"
                    title="Cỡ chữ nhỏ (15px)"
                    @click="fontSize = 'sm'"
                  >
                    A-
                  </button>
                  <button
                    type="button"
                    class="font-size-btn"
                    :class="{ active: fontSize === 'md' }"
                    title="Cỡ chữ vừa (17px)"
                    @click="fontSize = 'md'"
                  >
                    A
                  </button>
                  <button
                    type="button"
                    class="font-size-btn"
                    :class="{ active: fontSize === 'lg' }"
                    title="Cỡ chữ lớn (19px)"
                    @click="fontSize = 'lg'"
                  >
                    A+
                  </button>
                </div>

                <!-- Đánh dấu hoàn thành bài học -->
                <v-btn
                  v-if="authStore.user?.role === 'STUDENT'"
                  :color="isCompleted ? 'success' : 'grey-lighten-2'"
                  :variant="isCompleted ? 'flat' : 'outlined'"
                  rounded="pill"
                  size="small"
                  :loading="completingLoading"
                  class="font-weight-bold text-none px-3"
                  @click="toggleCompleted"
                >
                  <v-icon
                    :icon="
                      isCompleted
                        ? 'mdi-check-circle'
                        : 'mdi-check-circle-outline'
                    "
                    class="mr-1"
                  />
                  {{ isCompleted ? t("library.completed") : t("library.markCompleted") }}
                </v-btn>
              </div>
            </div>
          </v-card>

          <!-- Banner Tiếp tục từ chỗ đang đọc (chỉ STUDENT) -->
          <v-alert
            v-if="resumePrompt && !isCompleted"
            type="info"
            variant="tonal"
            rounded="xl"
            class="mb-5"
          >
            <div class="d-flex align-center justify-space-between flex-wrap ga-2">
              <span class="font-weight-bold text-body-2">
                {{ t("library.reading.resumeTitle", { percent: resumePrompt.scrollPercent }) }}
              </span>
              <div class="d-flex ga-2">
                <v-btn size="small" variant="text" @click="dismissResume">
                  {{ t("library.reading.restartAction") }}
                </v-btn>
                <v-btn size="small" color="primary" variant="flat" rounded="pill" @click="applyResume">
                  {{ t("library.reading.resumeAction") }}
                </v-btn>
              </div>
            </div>
          </v-alert>

          <!-- KHU VỰC HIỂN THỊ NỘI DUNG BÀI HỌC THEO THẺ SƯ PHẠM (Cardified Pedagogical Content) -->
          <div
            v-if="lesson.content"
            ref="lessonContentRef"
            class="lesson-cards-container"
            :class="`font-size-${fontSize}`"
          >
            <!-- Render từng khối nội dung sư phạm đã phân tích -->
            <div
              v-for="(section, sIdx) in parsedSections"
              :id="section.id"
              :key="sIdx"
              class="pedagogical-card mb-5"
              :class="`section-${section.type}`"
            >
              <!-- Tiêu đề khối sư phạm kèm icon màu sắc -->
              <div
                class="section-card-header d-flex align-center justify-space-between mb-3"
              >
                <div class="d-flex align-center ga-2">
                  <v-avatar
                    :color="section.badgeColor"
                    size="32"
                    class="section-avatar"
                  >
                    <v-icon :icon="section.icon" size="18" color="white" />
                  </v-avatar>
                  <span class="section-title text-subtitle-1 font-weight-black">
                    {{ section.title }}
                  </span>
                </div>
                <v-chip
                  v-if="section.tag"
                  :color="section.badgeColor"
                  variant="tonal"
                  size="x-small"
                  class="font-weight-black"
                >
                  {{ section.tag }}
                </v-chip>
              </div>

              <!-- Nội dung khối -->
              <div class="section-card-body text-body-1">
                <!-- Giao diện Thẻ từ vựng (khi >= 3 mục khớp và không ở chế độ danh sách) -->
                <template v-if="section.vocabCards && section.vocabCards.length >= 3 && !vocabListMode[sIdx]">
                  <div class="d-flex flex-wrap align-center justify-space-between ga-2 mb-3">
                    <div class="d-flex align-center ga-2">
                      <v-chip
                        size="x-small"
                        :color="vocabFilterUnmastered[sIdx] ? 'grey' : 'primary'"
                        :variant="vocabFilterUnmastered[sIdx] ? 'tonal' : 'flat'"
                        class="cursor-pointer font-weight-bold"
                        @click="vocabFilterUnmastered[sIdx] = false"
                      >
                        {{ t("library.reading.vocabFilterAll") }}
                      </v-chip>
                      <v-chip
                        size="x-small"
                        :color="vocabFilterUnmastered[sIdx] ? 'primary' : 'grey'"
                        :variant="vocabFilterUnmastered[sIdx] ? 'flat' : 'tonal'"
                        class="cursor-pointer font-weight-bold"
                        @click="vocabFilterUnmastered[sIdx] = true"
                      >
                        {{ t("library.reading.vocabFilterUnmastered") }}
                      </v-chip>
                    </div>
                    <v-btn
                      size="x-small"
                      variant="text"
                      color="primary"
                      prepend-icon="mdi-format-list-bulleted"
                      @click="vocabListMode[sIdx] = true"
                    >
                      {{ t("library.reading.vocabViewList") }}
                    </v-btn>
                  </div>

                  <v-row dense class="mb-3">
                    <v-col
                      v-for="card in filteredVocabCards(sIdx, section.vocabCards)"
                      :key="card.id"
                      cols="12"
                      sm="6"
                    >
                      <div
                        class="vocab-card"
                        :class="{ 'vocab-card--flipped': flippedCards[cardKey(sIdx, card.id)] }"
                        role="button"
                        tabindex="0"
                        :aria-label="`${card.word} - ${t('library.reading.vocabFlipHint')}`"
                        @click="toggleFlipCard(sIdx, card.id)"
                        @keydown.enter.prevent="toggleFlipCard(sIdx, card.id)"
                        @keydown.space.prevent="toggleFlipCard(sIdx, card.id)"
                      >
                        <div class="vocab-card-inner">
                          <!-- Mặt trước -->
                          <div class="vocab-card-face vocab-card-front pa-4">
                            <div class="d-flex align-start justify-space-between w-100">
                              <div>
                                <div class="text-subtitle-1 font-weight-black text-primary">
                                  {{ card.word }}
                                </div>
                                <span v-if="card.pos" class="text-caption text-secondary font-weight-bold">
                                  ({{ card.pos }})
                                </span>
                              </div>
                              <v-btn
                                v-if="hasVocabVoice"
                                icon="mdi-volume-high"
                                size="x-small"
                                variant="tonal"
                                color="primary"
                                :aria-label="t('library.reading.vocabSpeak')"
                                @click.stop="speakWord(card.word)"
                              />
                            </div>
                            <div class="d-flex align-center justify-space-between w-100 mt-3">
                              <span class="text-caption text-medium-emphasis">
                                {{ t("library.reading.vocabFlipHint") }}
                              </span>
                              <v-btn
                                size="x-small"
                                :color="masteredCards[cardKey(sIdx, card.id)] ? 'success' : 'grey'"
                                :variant="masteredCards[cardKey(sIdx, card.id)] ? 'flat' : 'text'"
                                @click.stop="toggleMasteredCard(sIdx, card.id)"
                              >
                                {{ t("library.reading.vocabMarkMastered") }}
                              </v-btn>
                            </div>
                          </div>

                          <!-- Mặt sau -->
                          <div class="vocab-card-face vocab-card-back pa-4">
                            <div class="text-subtitle-2 font-weight-bold text-primary mb-1">
                              {{ card.meaning }}
                            </div>
                            <div v-if="card.example" class="text-caption text-secondary">
                              <span class="font-weight-bold">{{ t("library.reading.vocabExamplePrefix") }}</span>
                              {{ card.example }}
                            </div>
                          </div>
                        </div>
                      </div>
                    </v-col>
                  </v-row>
                </template>

                <!-- Nút quay lại dạng thẻ nếu đang ở chế độ danh sách -->
                <div
                  v-else-if="section.vocabCards && section.vocabCards.length >= 3 && vocabListMode[sIdx]"
                  class="d-flex justify-end mb-2"
                >
                  <v-btn
                    size="x-small"
                    variant="text"
                    color="primary"
                    prepend-icon="mdi-cards-outline"
                    @click="vocabListMode[sIdx] = false"
                  >
                    {{ t("library.reading.vocabViewCards") }}
                  </v-btn>
                </div>

                <!-- Nội dung văn bản chuẩn (khi không dùng thẻ, hoặc phần plainLines, hoặc chế độ danh sách) -->
                <template
                  v-if="!section.vocabCards || section.vocabCards.length < 3 || vocabListMode[sIdx]"
                >
                  <template
                    v-for="(block, pIdx) in section.paragraphs"
                    :key="pIdx"
                  >
                  <p
                    v-if="block.type === 'text'"
                    class="section-paragraph mb-2"
                    :data-block-key="`s${sIdx}-b${pIdx}`"
                    @mouseup="handleBlockSelection($event, block.content)"
                    @touchend="handleBlockSelection($event, block.content)"
                  >
                    <HighlightableText
                      :text="block.content"
                      :block-key="`s${sIdx}-b${pIdx}`"
                      :annotations="lessonAnnotations"
                      @select-annotation="openAnnotationPopover"
                    />
                  </p>
                  <h3
                    v-else-if="block.type === 'subheading'"
                    :id="block.id"
                    class="lesson-subheading"
                    :data-block-key="`s${sIdx}-b${pIdx}`"
                    @mouseup="handleBlockSelection($event, block.content)"
                    @touchend="handleBlockSelection($event, block.content)"
                  >
                    <HighlightableText
                      :text="block.content"
                      :block-key="`s${sIdx}-b${pIdx}`"
                      :annotations="lessonAnnotations"
                      @select-annotation="openAnnotationPopover"
                    />
                  </h3>
                  <ul
                    v-else-if="block.type === 'bullet-list'"
                    class="lesson-list lesson-bullet-list"
                  >
                    <li
                      v-for="(item, itemIdx) in block.items"
                      :key="itemIdx"
                      :data-block-key="`s${sIdx}-b${pIdx}-i${itemIdx}`"
                      @mouseup="handleBlockSelection($event, item)"
                      @touchend="handleBlockSelection($event, item)"
                    >
                      <HighlightableText
                        :text="item"
                        :block-key="`s${sIdx}-b${pIdx}-i${itemIdx}`"
                        :annotations="lessonAnnotations"
                        @select-annotation="openAnnotationPopover"
                      />
                    </li>
                  </ul>
                  <div v-else-if="block.type === 'steps'" class="lesson-steps">
                    <div
                      v-for="(item, itemIdx) in block.items"
                      :key="itemIdx"
                      class="lesson-step"
                    >
                      <span class="lesson-step-number">{{ itemIdx + 1 }}</span>
                      <span
                        class="lesson-step-text"
                        :data-block-key="`s${sIdx}-b${pIdx}-i${itemIdx}`"
                        @mouseup="handleBlockSelection($event, item)"
                        @touchend="handleBlockSelection($event, item)"
                      >
                        <HighlightableText
                          :text="item"
                          :block-key="`s${sIdx}-b${pIdx}-i${itemIdx}`"
                          :annotations="lessonAnnotations"
                          @select-annotation="openAnnotationPopover"
                        />
                      </span>
                    </div>
                  </div>
                  <aside
                    v-else-if="block.type === 'callout'"
                    class="lesson-callout"
                  >
                    <span class="lesson-callout-label">{{ block.label }}</span>
                    <span
                      :data-block-key="`s${sIdx}-b${pIdx}`"
                      @mouseup="handleBlockSelection($event, block.content)"
                      @touchend="handleBlockSelection($event, block.content)"
                    >
                      <HighlightableText
                        :text="block.content"
                        :block-key="`s${sIdx}-b${pIdx}`"
                        :annotations="lessonAnnotations"
                        @select-annotation="openAnnotationPopover"
                      />
                    </span>
                  </aside>
                  <figure v-else class="lesson-image-block my-4">
                    <img
                      :src="block.src"
                      :alt="block.alt"
                      loading="lazy"
                      referrerpolicy="no-referrer"
                    />
                    <figcaption v-if="block.alt">{{ block.alt }}</figcaption>
                  </figure>
                  </template>
                </template>

                <!-- Phần ĐÁP ÁN ẩn sau nút "Xem đáp án" -->
                <div v-if="section.answerBlocks && section.answerBlocks.length" class="mt-4">
                  <v-btn
                    size="small"
                    variant="tonal"
                    color="purple"
                    rounded="pill"
                    :prepend-icon="revealedAnswers[sIdx] ? 'mdi-eye-off-outline' : 'mdi-eye-outline'"
                    @click="revealedAnswers[sIdx] = !revealedAnswers[sIdx]"
                  >
                    {{ revealedAnswers[sIdx] ? t("library.reading.hideAnswer") : t("library.reading.showAnswer") }}
                  </v-btn>

                  <v-card
                    v-if="revealedAnswers[sIdx]"
                    variant="tonal"
                    color="purple"
                    rounded="lg"
                    class="pa-4 mt-3"
                  >
                    <div class="text-caption font-weight-black mb-2">
                      {{ t("library.reading.answerTitle") }}
                    </div>
                    <template v-for="(block, aIdx) in section.answerBlocks" :key="aIdx">
                      <p
                        v-if="block.type === 'text'"
                        class="mb-1 text-body-2"
                        :data-block-key="`s${sIdx}-ans-${aIdx}`"
                        @mouseup="handleBlockSelection($event, block.content)"
                        @touchend="handleBlockSelection($event, block.content)"
                      >
                        <HighlightableText
                          :text="block.content"
                          :block-key="`s${sIdx}-ans-${aIdx}`"
                          :annotations="lessonAnnotations"
                          @select-annotation="openAnnotationPopover"
                        />
                      </p>
                      <ul v-else-if="block.type === 'bullet-list'" class="lesson-list lesson-bullet-list text-body-2">
                        <li
                          v-for="(item, iIdx) in block.items"
                          :key="iIdx"
                          :data-block-key="`s${sIdx}-ans-${aIdx}-i${iIdx}`"
                          @mouseup="handleBlockSelection($event, item)"
                          @touchend="handleBlockSelection($event, item)"
                        >
                          <HighlightableText
                            :text="item"
                            :block-key="`s${sIdx}-ans-${aIdx}-i${iIdx}`"
                            :annotations="lessonAnnotations"
                            @select-annotation="openAnnotationPopover"
                          />
                        </li>
                      </ul>
                      <div v-else-if="block.type === 'steps'" class="lesson-steps">
                        <div v-for="(item, iIdx) in block.items" :key="iIdx" class="lesson-step text-body-2">
                          <span class="lesson-step-number">{{ iIdx + 1 }}</span>
                          <span
                            class="lesson-step-text"
                            :data-block-key="`s${sIdx}-ans-${aIdx}-i${iIdx}`"
                            @mouseup="handleBlockSelection($event, item)"
                            @touchend="handleBlockSelection($event, item)"
                          >
                            <HighlightableText
                              :text="item"
                              :block-key="`s${sIdx}-ans-${aIdx}-i${iIdx}`"
                              :annotations="lessonAnnotations"
                              @select-annotation="openAnnotationPopover"
                            />
                          </span>
                        </div>
                      </div>
                      <p
                        v-else-if="block.content"
                        class="mb-1 text-body-2"
                        :data-block-key="`s${sIdx}-ans-${aIdx}`"
                        @mouseup="handleBlockSelection($event, block.content)"
                        @touchend="handleBlockSelection($event, block.content)"
                      >
                        <HighlightableText
                          :text="block.content"
                          :block-key="`s${sIdx}-ans-${aIdx}`"
                          :annotations="lessonAnnotations"
                          @select-annotation="openAnnotationPopover"
                        />
                      </p>
                    </template>
                  </v-card>
                </div>

                <!-- Checkbox tương tác đặc biệt cho phần TỰ THỬ / THỬ THÁCH -->
                <div
                  v-if="section.type === 'practice'"
                  class="challenge-action mt-4 pa-3 rounded-lg d-flex align-center justify-space-between"
                  :class="{ 'challenge-done': challengeCompleted }"
                >
                  <div class="d-flex align-center ga-2">
                    <v-checkbox-btn
                      v-model="challengeCompleted"
                      color="purple"
                      density="compact"
                      hide-details
                    />
                    <span class="font-weight-bold text-body-2">
                      {{
                        challengeCompleted
                          ? "Tuyệt vời! Em đã hoàn thành thử thách này 🎉"
                          : "Em đã tự thử và làm được bài tập này chưa?"
                      }}
                    </span>
                  </div>
                  <v-chip
                    v-if="challengeCompleted"
                    color="purple"
                    variant="flat"
                    size="small"
                    class="font-weight-bold"
                  >
                    +10 Điểm tích cực
                  </v-chip>
                </div>
              </div>
            </div>
          </div>

          <!-- Trạng thái chưa có nội dung -->
          <div
            v-else
            class="text-center py-10 my-4 pa-6 rounded-xl bg-shub-empty bg-white"
          >
            <DuckBearMascot
              :size="80"
              mood="reading"
              class="mb-3 animate-float"
            />
            <h3 class="text-h6 font-weight-black text-primary mb-1">
              Bài học đang được chuẩn bị
            </h3>
            <p class="text-body-2 text-secondary mb-5">
              Nội dung chi tiết cho bài giảng này sẽ được cập nhật sớm.
            </p>
            <v-btn
              v-if="authStore.isTeacher"
              color="primary"
              rounded="pill"
              class="btn-shub-primary px-6 font-weight-bold"
              prepend-icon="mdi-pencil"
              @click="openEditModal"
            >
              Soạn nội dung ngay
            </v-btn>
          </div>

          <!-- KHỐI KIỂM TRA NHANH CUỐI BÀI (chỉ hiện cho STUDENT) -->
          <v-card
            v-if="authStore.user?.role === 'STUDENT' && quizAvailable"
            class="rounded-xl pa-5 bg-white mt-6 border"
            elevation="0"
          >
            <div class="d-flex flex-column flex-sm-row align-start align-sm-center justify-space-between ga-3">
              <div class="d-flex align-center ga-3">
                <v-avatar color="primary" variant="tonal" size="44">
                  <v-icon icon="mdi-lightning-bolt" color="primary" />
                </v-avatar>
                <div>
                  <div class="text-subtitle-1 font-weight-black text-primary">
                    {{ t("library.quickQuizTitle") }}
                  </div>
                  <div class="text-caption text-secondary">
                    {{ t("library.quickQuizSubtitle") }}
                  </div>
                </div>
              </div>
              <v-btn
                color="primary"
                rounded="pill"
                class="btn-shub-primary font-weight-bold text-none px-5"
                prepend-icon="mdi-play-circle-outline"
                @click="showQuizDialog = true"
              >
                {{ t("library.startQuickQuiz") }}
              </v-btn>
            </div>
          </v-card>

          <!-- THANH CHUYỂN BÀI HỌC CUỐI TRANG (Bottom Lesson Pager) -->
          <v-card
            class="rounded-xl pa-4 bg-white mt-8 bottom-pager-card border"
            elevation="0"
          >
            <div
              class="d-flex flex-column flex-sm-row justify-space-between align-center ga-4"
            >
              <!-- Nút Bài trước -->
              <div class="w-100 w-sm-50 text-left">
                <v-btn
                  v-if="prevLesson"
                  variant="outlined"
                  color="secondary"
                  rounded="pill"
                  block
                  class="font-weight-bold text-none justify-start px-4 text-truncate"
                  @click="goToLesson(prevLesson.id)"
                >
                  <v-icon start icon="mdi-arrow-left" />
                  <span class="text-truncate">{{
                    t("lesson.previous", { title: prevLesson.title })
                  }}</span>
                </v-btn>
                <div v-else class="text-caption text-disabled px-4 py-2">
                  <v-icon icon="mdi-flag-outline" size="14" class="mr-1" />
                  {{ t("lesson.firstInChapter") }}
                </div>
              </div>

              <!-- Nút Bài tiếp theo -->
              <div class="lesson-next-wrap w-100 w-sm-50">
                <v-btn
                  v-if="nextLesson"
                  color="primary"
                  rounded="pill"
                  block
                  class="btn-shub-primary lesson-next-btn font-weight-bold text-none px-5"
                  @click="goToLesson(nextLesson.id)"
                >
                  <span class="lesson-next-copy">
                    <span class="lesson-next-label">{{
                      t("lesson.next")
                    }}</span>
                    <span class="lesson-next-title">{{
                      nextLesson.title
                    }}</span>
                  </span>
                  <v-icon class="lesson-next-icon" icon="mdi-arrow-right" />
                </v-btn>
                <div
                  v-else
                  class="text-caption text-success font-weight-bold px-4 py-2"
                >
                  <v-icon icon="mdi-check-decagram" size="16" class="mr-1" />
                  {{ t("lesson.chapterComplete") }}
                </div>
              </div>
            </div>
          </v-card>
        </div>
          </div><!-- /.lesson-main-column -->

          <!-- Cột Mục lục sticky bên phải cho Desktop (>= 1280px) -->
          <aside
            v-if="tocItems.length > 1 && !showNotesDrawer"
            class="lesson-toc-column d-none d-xl-block"
            :aria-label="t('library.reading.tocAriaLabel')"
          >
            <v-card rounded="xl" elevation="0" border class="pa-4 bg-white lesson-toc-sticky">
              <div class="text-caption font-weight-black text-secondary mb-3 text-uppercase">
                {{ t("library.reading.tocTitle") }}
              </div>
              <nav>
                <ul class="toc-list">
                  <li v-for="item in tocItems" :key="item.id">
                    <a
                      :href="`#${item.id}`"
                      class="toc-link"
                      :class="{
                        'toc-link--active': activeSectionId === item.id,
                        'toc-link--sub': item.level === 2,
                      }"
                      @click.prevent="scrollToSection(item.id)"
                    >
                      {{ item.title }}
                    </a>
                  </li>
                </ul>
              </nav>
            </v-card>
          </aside>
        </div><!-- /.lesson-layout-grid -->
      </v-container>

      <!-- Bottom sheet Mục lục cho Mobile/Tablet (< 1280px) -->
      <v-bottom-sheet v-model="showMobileToc">
        <v-card rounded="t-xl" class="pa-5">
          <div class="text-subtitle-1 font-weight-black text-primary mb-3">
            {{ t("library.reading.tocTitle") }}
          </div>
          <v-list density="compact" class="pa-0">
            <v-list-item
              v-for="item in tocItems"
              :key="item.id"
              rounded="lg"
              :active="activeSectionId === item.id"
              color="primary"
              :class="{ 'pl-7': item.level === 2 }"
              @click="scrollToSection(item.id); showMobileToc = false"
            >
              <v-list-item-title class="font-weight-medium">{{ item.title }}</v-list-item-title>
            </v-list-item>
          </v-list>
        </v-card>
      </v-bottom-sheet>

      <!-- Dialog Chỉnh Sửa Bài Học Cho Giáo Viên -->
      <v-dialog v-model="showEditDialog" max-width="720" persistent>
        <v-card class="rounded-xl pa-6">
          <div class="d-flex align-center mb-5">
            <v-avatar color="primary" variant="tonal" size="46" class="mr-3">
              <v-icon
                icon="mdi-file-document-edit-outline"
                size="24"
                color="primary"
              />
            </v-avatar>
            <div>
              <h2 class="text-h6 font-weight-black text-primary">
                {{ t("lesson.editTitle") }}
              </h2>
              <span class="text-caption text-secondary">{{
                t("lesson.editSubtitle")
              }}</span>
            </div>
          </div>

          <v-form ref="formRef" @submit.prevent="handleUpdateLesson">
            <div class="mb-4">
              <label
                class="text-caption font-weight-bold text-secondary mb-1 d-block"
                >{{ t("lesson.titleLabel") }}</label
              >
              <v-text-field
                v-model="editForm.title"
                :placeholder="t('lesson.titlePlaceholder')"
                variant="outlined"
                rounded="lg"
                density="comfortable"
                color="primary"
                :rules="requiredRule"
                hide-details="auto"
              />
            </div>

            <div class="mb-4">
              <label
                class="text-caption font-weight-bold text-secondary mb-1 d-block"
                >{{ t("lesson.orderLabel") }}</label
              >
              <v-text-field
                v-model="editForm.orderIndex"
                type="number"
                variant="outlined"
                rounded="lg"
                density="comfortable"
                min="0"
                color="primary"
                hide-details="auto"
              />
            </div>

            <!-- Thanh chèn mẫu sư phạm nhanh 1-Click -->
            <div class="mb-2">
              <div class="d-flex justify-space-between align-center mb-1">
                <label class="text-caption font-weight-bold text-secondary">{{
                  t("lesson.contentLabel")
                }}</label>
                <span class="text-caption text-secondary">{{
                  t("lesson.insertTemplateHint")
                }}</span>
              </div>
              <div class="d-flex flex-wrap ga-2 mb-2">
                <v-btn
                  size="x-small"
                  variant="tonal"
                  color="info"
                  rounded="pill"
                  class="font-weight-bold text-none"
                  @click="
                    insertTemplate('MỤC TIÊU\nEm nói được mục tiêu bài học...')
                  "
                >
                  + {{ t("lesson.templateObjective") }}
                </v-btn>
                <v-btn
                  size="x-small"
                  variant="tonal"
                  color="primary"
                  rounded="pill"
                  class="font-weight-bold text-none"
                  @click="
                    insertTemplate('CÙNG HỌC\nKiến thức trọng tâm bài học...')
                  "
                >
                  + {{ t("lesson.templateLearn") }}
                </v-btn>
                <v-btn
                  size="x-small"
                  variant="tonal"
                  color="success"
                  rounded="pill"
                  class="font-weight-bold text-none"
                  @click="insertTemplate('VÍ DỤ\nVí dụ minh họa cụ thể...')"
                >
                  + {{ t("lesson.templateExample") }}
                </v-btn>
                <v-btn
                  size="x-small"
                  variant="tonal"
                  color="warning"
                  rounded="pill"
                  class="font-weight-bold text-none"
                  @click="
                    insertTemplate('EM GHI NHỚ\nĐiều quan trọng cần ghi nhớ...')
                  "
                >
                  + {{ t("lesson.templateRemember") }}
                </v-btn>
                <v-btn
                  size="x-small"
                  variant="tonal"
                  color="purple"
                  rounded="pill"
                  class="font-weight-bold text-none"
                  @click="insertTemplate('TỰ THỬ\nThực hành bài tập tự thử...')"
                >
                  + {{ t("lesson.templatePractice") }}
                </v-btn>
              </div>
              <div class="d-flex align-center ga-2 mb-2">
                <v-btn
                  size="small"
                  variant="tonal"
                  color="teal"
                  prepend-icon="mdi-image-plus"
                  @click="insertImage"
                >
                  {{ t("lesson.insertImage") }}
                </v-btn>
                <span class="text-caption text-secondary">{{
                  t("lesson.imageUrlHint")
                }}</span>
              </div>
              <v-textarea
                v-model="editForm.content"
                :placeholder="t('lesson.contentPlaceholder')"
                variant="outlined"
                rounded="lg"
                density="comfortable"
                rows="10"
                color="primary"
                hide-details="auto"
              />
            </div>

            <div class="d-flex justify-end ga-3 pt-4 border-t">
              <v-btn
                variant="text"
                rounded="pill"
                class="font-weight-bold px-4"
                :disabled="isSubmitting"
                @click="showEditDialog = false"
              >
                {{ t("lesson.cancel") }}
              </v-btn>
              <v-btn
                color="primary"
                rounded="pill"
                class="btn-shub-primary px-6 font-weight-bold"
                :loading="isSubmitting"
                @click="handleUpdateLesson"
              >
                {{ t("lesson.save") }}
              </v-btn>
            </div>
          </v-form>
        </v-card>
      </v-dialog>

      <LessonQuickQuizDialog
        v-model="showQuizDialog"
        :lesson-id="lessonId"
        :next-lesson-id="nextLesson?.id || null"
        @go-lesson="goToLesson"
      />

      <!-- Snackbar Thông Báo -->
      <v-snackbar
        v-model="snackbar.show"
        :color="snackbar.color"
        rounded="pill"
        timeout="3500"
        location="top right"
      >
        <div class="d-flex align-center">
          <v-icon
            :icon="
              snackbar.color === 'error'
                ? 'mdi-alert-circle'
                : 'mdi-check-circle'
            "
            class="mr-2"
          />
          <span class="font-weight-bold">{{ snackbar.message }}</span>
        </div>
        <template #actions>
          <v-btn
            v-if="snackbar.actionRoute"
            variant="text"
            size="small"
            class="font-weight-bold"
            @click="
              router.push(snackbar.actionRoute);
              snackbar.show = false;
            "
          >
            {{ snackbar.actionLabel }}
          </v-btn>
          <v-btn variant="text" size="small" @click="snackbar.show = false">{{
            t("lesson.close")
          }}</v-btn>
        </template>
      </v-snackbar>

        <!-- Dialog xem trước & lưu Flashcard từ bài học -->
      <v-dialog v-model="showFlashcardModal" max-width="680" scrollable>
        <v-card class="rounded-xl pa-5">
          <div class="mb-3">
            <h3 class="text-h6 font-weight-bold text-primary">
              {{ t("flashcards.fromLessonTitle") }}
            </h3>
            <p class="text-body-2 text-secondary mb-0">
              {{ t("flashcards.fromLessonSubtitle") }}
            </p>
          </div>

          <v-text-field
            v-model="flashcardDeckTitle"
            :label="t('flashcards.deckTitleLabel')"
            variant="outlined"
            density="comfortable"
            maxlength="120"
            class="mb-3"
          />

          <v-select
            v-model="flashcardSubject"
            :items="flashcardSubjectOptions"
            item-title="title"
            item-value="value"
            :label="t('flashcards.deckSubjectLabel')"
            :placeholder="t('flashcards.subjectPlaceholder')"
            variant="outlined"
            density="comfortable"
            class="mb-3"
          />

          <div class="text-caption font-weight-bold text-primary mb-2">
            {{
              t("flashcards.fromLessonCount", {
                selected: selectedFlashcardCount,
                total: flashcardDrafts.length,
              })
            }}
          </div>

          <div style="max-height: 360px; overflow-y: auto" class="pr-1">
            <v-card
              v-for="(item, idx) in flashcardDrafts"
              :key="idx"
              variant="outlined"
              class="rounded-lg pa-3 mb-2"
            >
              <div class="d-flex align-start ga-2">
                <v-checkbox
                  v-model="item.selected"
                  density="compact"
                  hide-details
                  color="primary"
                />
                <div class="flex-grow-1">
                  <v-row dense>
                    <v-col cols="12" sm="6">
                      <v-text-field
                        v-model="item.front"
                        :label="t('flashcards.frontLabel')"
                        variant="outlined"
                        density="compact"
                        maxlength="500"
                        hide-details
                        @focusin="setDraftFocus(idx, 'front', $event)"
                      />
                    </v-col>
                    <v-col cols="12" sm="6">
                      <v-text-field
                        v-model="item.back"
                        :label="t('flashcards.backLabel')"
                        variant="outlined"
                        density="compact"
                        maxlength="500"
                        hide-details
                        @focusin="setDraftFocus(idx, 'back', $event)"
                      />
                    </v-col>
                    <v-col cols="12" class="mt-1">
                      <v-text-field
                        v-model="item.example"
                        :label="t('flashcards.exampleLabel')"
                        variant="outlined"
                        density="compact"
                        maxlength="300"
                        hide-details
                        @focusin="setDraftFocus(idx, 'example', $event)"
                      />
                    </v-col>
                  </v-row>
                </div>
              </div>
            </v-card>
          </div>

          <SymbolPalette
            :subject="book?.subject || ''"
            class="mt-2"
            @insert="insertIntoDraft"
          />

          <v-alert
            v-if="flashcardModalError"
            type="error"
            variant="tonal"
            class="mt-3"
          >
            {{ flashcardModalError }}
          </v-alert>

          <div class="d-flex justify-end ga-2 mt-4">
            <v-btn
              variant="text"
              class="text-none"
              @click="showFlashcardModal = false"
            >
              {{ t("flashcards.cancel") }}
            </v-btn>
            <v-btn
              color="primary"
              variant="flat"
              rounded="pill"
              class="font-weight-bold text-none px-5"
              :loading="savingFlashcards"
              :disabled="selectedFlashcardCount === 0"
              @click="saveFlashcardsFromLesson"
            >
              {{ t("flashcards.fromLessonSave") }}
            </v-btn>
          </div>
        </v-card>
      </v-dialog>
      <!-- Thanh công cụ nổi khi bôi đen văn bản (chỉ STUDENT) -->
      <v-card
        v-if="authStore.isStudent && selectionToolbar.visible"
        class="annotation-floating-toolbar pa-2 rounded-pill d-flex align-center ga-1 elevation-8"
        :style="{
          top: `${selectionToolbar.top}px`,
          left: `${selectionToolbar.left}px`,
        }"
      >
        <v-btn
          v-for="c in ANNOTATION_COLOR_OPTIONS"
          :key="c.value"
          icon
          size="x-small"
          :aria-label="t(c.labelKey)"
          @mousedown.prevent
          @click="createHighlightFromSelection(c.value)"
        >
          <span class="color-dot" :class="`color-dot-${c.value.toLowerCase()}`" />
        </v-btn>
        <v-divider vertical class="mx-1" />
        <v-btn
          size="x-small"
          variant="text"
          color="primary"
          class="text-none font-weight-bold"
          prepend-icon="mdi-note-plus-outline"
          @mousedown.prevent
          @click="openNewNoteFromSelection"
        >
          {{ t("library.reading.annotations.addNote") }}
        </v-btn>
        <v-btn
          size="x-small"
          variant="text"
          color="primary"
          class="text-none font-weight-bold"
          prepend-icon="mdi-cards-outline"
          @mousedown.prevent
          @click="openQuoteFlashcardModal"
        >
          {{ t("library.reading.annotations.createFlashcard") }}
        </v-btn>
      </v-card>

      <!-- Dialog xem/sửa ghi chú -->
      <v-dialog v-model="annotationDialogOpen" max-width="460">
        <v-card class="rounded-xl pa-5">
          <h3 class="text-h6 font-weight-bold text-primary mb-3">
            {{
              editingAnnotation?.id
                ? t("library.reading.annotations.editNote")
                : t("library.reading.annotations.addNote")
            }}
          </h3>
          <div class="text-body-2 font-weight-bold mb-3 pa-2 rounded-lg bg-grey-lighten-4">
            {{ annotationForm.quote }}
          </div>
          <div class="d-flex align-center ga-2 mb-3">
            <v-btn
              v-for="c in ANNOTATION_COLOR_OPTIONS"
              :key="c.value"
              icon
              size="small"
              :variant="annotationForm.color === c.value ? 'tonal' : 'text'"
              :color="annotationForm.color === c.value ? 'primary' : undefined"
              :aria-label="t(c.labelKey)"
              @click="annotationForm.color = c.value"
            >
              <span class="color-dot" :class="`color-dot-${c.value.toLowerCase()}`" />
            </v-btn>
          </div>
          <v-textarea
            v-model="annotationForm.note"
            :label="t('library.reading.annotations.noteLabel')"
            variant="outlined"
            rows="3"
            maxlength="1000"
            counter="1000"
          />
          <div class="d-flex justify-space-between align-center mt-4">
            <v-btn
              v-if="editingAnnotation?.id"
              color="error"
              variant="text"
              class="text-none"
              @click="requestDeleteAnnotation(editingAnnotation)"
            >
              {{ t("library.reading.annotations.deleteBtn") }}
            </v-btn>
            <span v-else />
            <div class="d-flex ga-2">
              <v-btn
                variant="text"
                class="text-none"
                @click="annotationDialogOpen = false"
              >
                {{ t("library.reading.annotations.cancelBtn") }}
              </v-btn>
              <v-btn
                color="primary"
                variant="flat"
                rounded="pill"
                class="font-weight-bold text-none px-5"
                :loading="savingAnnotation"
                @click="saveAnnotationDialog"
              >
                {{ t("library.reading.annotations.saveBtn") }}
              </v-btn>
            </div>
          </div>
        </v-card>
      </v-dialog>

      <!-- Dialog tạo Flashcard từ đoạn trích -->
      <v-dialog v-model="quoteFlashcardDialogOpen" max-width="480">
        <v-card class="rounded-xl pa-5">
          <h3 class="text-h6 font-weight-bold text-primary mb-3">
            {{ t("library.reading.annotations.createFlashcard") }}
          </h3>
          <v-text-field
            v-model="quoteFlashcardForm.front"
            :label="t('flashcards.frontLabel')"
            variant="outlined"
            maxlength="500"
            class="mb-2"
          />
          <v-text-field
            v-model="quoteFlashcardForm.back"
            :label="t('flashcards.backLabel')"
            variant="outlined"
            maxlength="500"
            autofocus
            class="mb-2"
          />
          <v-select
            v-model="quoteFlashcardForm.deckId"
            :items="quoteDeckOptions"
            item-title="title"
            item-value="id"
            :label="t('library.reading.annotations.flashcardDeckLabel')"
            variant="outlined"
            density="comfortable"
          />
          <div class="d-flex justify-end ga-2 mt-4">
            <v-btn
              variant="text"
              class="text-none"
              @click="quoteFlashcardDialogOpen = false"
            >
              {{ t("library.reading.annotations.cancelBtn") }}
            </v-btn>
            <v-btn
              color="primary"
              variant="flat"
              rounded="pill"
              class="font-weight-bold text-none px-5"
              :loading="savingQuoteFlashcard"
              :disabled="!quoteFlashcardForm.front.trim() || !quoteFlashcardForm.back.trim()"
              @click="saveQuoteFlashcard"
            >
              {{ t("library.reading.annotations.saveBtn") }}
            </v-btn>
          </div>
        </v-card>
      </v-dialog>

      <ConfirmDialog
        v-model="deleteAnnotationDialogOpen"
        :title="t('library.reading.annotations.deleteBtn')"
        :message="t('library.reading.annotations.deleteConfirm')"
        @confirm="confirmDeleteAnnotation"
      />
    </v-main>

    <!-- Dock beside the lesson on desktop; use an overlay drawer on smaller screens. -->
    <v-navigation-drawer
      v-if="authStore.isStudent"
      v-model="showNotesDrawer"
      location="right"
      :permanent="!mobile"
      :temporary="mobile"
      :width="360"
      class="lesson-notes-drawer"
    >
      <div class="pa-4">
        <div class="d-flex align-center justify-space-between mb-3">
          <h3 class="text-h6 font-weight-bold text-primary">
            {{ t("library.reading.annotations.lessonNotesTitle") }}
          </h3>
          <v-btn
            icon="mdi-close"
            size="small"
            variant="text"
            @click="showNotesDrawer = false"
          />
        </div>

        <div
          v-if="!lessonAnnotations.length"
          class="text-body-2 text-secondary py-6 text-center"
        >
          {{ t("library.reading.annotations.emptyLessonNotes") }}
        </div>

        <div v-else class="d-flex flex-column ga-3">
          <v-card
            v-for="ann in lessonAnnotations"
            :key="ann.id"
            variant="outlined"
            class="rounded-xl pa-3"
            @click="jumpToAnnotationInLesson(ann)"
          >
            <div class="d-flex align-center justify-space-between ga-2 mb-1">
              <span
                class="color-dot"
                :class="`color-dot-${ann.color.toLowerCase()}`"
              />
              <v-chip
                v-if="isAnnotationOrphaned(ann)"
                size="x-small"
                color="warning"
                variant="tonal"
              >
                {{ t("library.reading.annotations.orphanedBadge") }}
              </v-chip>
              <div class="ml-auto d-flex ga-1" @click.stop>
                <v-btn
                  icon="mdi-pencil-outline"
                  size="x-small"
                  variant="text"
                  @click="openAnnotationEditDialog(ann)"
                />
                <v-btn
                  icon="mdi-delete-outline"
                  size="x-small"
                  variant="text"
                  color="error"
                  @click="requestDeleteAnnotation(ann)"
                />
              </div>
            </div>
            <div class="text-body-2 font-weight-bold mb-1">
              {{ ann.quote }}
            </div>
            <div v-if="ann.note" class="text-caption text-secondary">
              {{ ann.note }}
            </div>
          </v-card>
        </div>
      </div>
    </v-navigation-drawer>
  </v-layout>
</template>

<script setup>
import { ref, computed, watch, onMounted, onBeforeUnmount, nextTick } from "vue";
import { useDisplay } from "vuetify";
import { useRoute, useRouter } from "vue-router";
import { useI18n } from "vue-i18n";
import { api } from "../../services/api";
import { useAuthStore } from "../../stores/auth";
import { useGamificationStore } from "../../stores/gamification";
import { useFlashcardStore } from "../../stores/flashcards";
import {
  buildFlashcardSubjectOptions,
  fetchBaseSubjects,
  getSubjectOptionValue,
} from "../../config/subjects.config.js";
import { extractFlashcardsFromLessonSections } from "../../utils/flashcardParsing";
import { computeCursorInsertion } from "../../utils/cursorInsert";
import SymbolPalette from "../../components/flashcards/SymbolPalette.vue";
import HighlightableText from "../../components/lessons/HighlightableText.vue";
import ConfirmDialog from "../../components/shared/ConfirmDialog.vue";
import {
  createLessonAnnotation,
  deleteAnnotation,
  listLessonAnnotations,
  updateAnnotation,
} from "../../services/annotations";
import {
  addFlashcards,
  createFlashcardDeck,
  listFlashcardDecks,
} from "../../services/flashcards";
import {
  anchorAnnotation,
  buildAnnotationFromSelection,
} from "../../utils/annotationAnchor";
import {
  parseVocabulary,
  splitPracticeAnswerText,
  getTtsLangForSubject,
  findTtsVoice,
} from "../../utils/lessonParsing";
import { VOCAB_CONFIG } from "../../config/lessonParsing.config";
import AppHeader from "../../components/shared/AppHeader.vue";
import TeacherSidebar from "../../components/shared/TeacherSidebar.vue";
import StudentSidebar from "../../components/shared/StudentSidebar.vue";
import DuckBearMascot from "../../components/shared/DuckBearMascot.vue";
import LessonQuickQuizDialog from "../../components/lessons/LessonQuickQuizDialog.vue";

const route = useRoute();
const router = useRouter();
const authStore = useAuthStore();
const { mobile } = useDisplay({ mobileBreakpoint: "lg" });
const gamificationStore = useGamificationStore();
const flashcardStore = useFlashcardStore();
const { t } = useI18n();

const lessonId = computed(() => route.params.id);
const lesson = ref(null);
const isLoading = ref(false);
const completingLoading = ref(false);
const showQuizDialog = ref(false);
const quizAvailable = ref(true);

// Reading UX state
const lessonContentRef = ref(null);
const readingPercent = ref(0);
const activeSectionId = ref("");
const showMobileToc = ref(false);
const vocabListMode = ref({});
const vocabFilterUnmastered = ref({});
const flippedCards = ref({});
const masteredCards = ref({});
const revealedAnswers = ref({});
const resumePrompt = ref(null);
const availableVoices = ref([]);

const hasVocabVoice = computed(() => {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) return false;
  const lang = getTtsLangForSubject(book.value?.subject);
  return Boolean(findTtsVoice(availableVoices.value, lang));
});

function speakWord(word) {
  if (typeof window === "undefined" || !("speechSynthesis" in window) || !word) return;
  window.speechSynthesis.cancel();
  const lang = getTtsLangForSubject(book.value?.subject);
  const voice = findTtsVoice(window.speechSynthesis.getVoices(), lang);
  if (!voice) return;
  const u = new SpeechSynthesisUtterance(word);
  u.lang = lang;
  u.voice = voice;
  u.rate = 0.9;
  window.speechSynthesis.speak(u);
}

function cardKey(sIdx, cardId) {
  return `${sIdx}:${cardId}`;
}

function toggleFlipCard(sIdx, cardId) {
  const k = cardKey(sIdx, cardId);
  flippedCards.value = { ...flippedCards.value, [k]: !flippedCards.value[k] };
}

function toggleMasteredCard(sIdx, cardId) {
  const k = cardKey(sIdx, cardId);
  masteredCards.value = { ...masteredCards.value, [k]: !masteredCards.value[k] };
}

function filteredVocabCards(sIdx, cards) {
  if (!vocabFilterUnmastered.value[sIdx]) return cards;
  return cards.filter((c) => !masteredCards.value[cardKey(sIdx, c.id)]);
}

// Kích thước chữ đọc ('sm' | 'md' | 'lg')
const fontSize = ref("md");

// Trạng thái đã hoàn thành bài học
const isCompleted = ref(false);

// Trạng thái thử thách tự thử
const challengeCompleted = ref(false);

// Snackbar thông báo
const snackbar = ref({
  show: false,
  message: "",
  color: "success",
});

function showNotice(message, color = "success") {
  snackbar.value = {
    show: true,
    message,
    color,
  };
}

// Dialog Chỉnh sửa bài học
const showEditDialog = ref(false);
const isSubmitting = ref(false);
const formRef = ref(null);
const editForm = ref({
  title: "",
  content: "",
  orderIndex: 0,
});

const requiredRule = [(v) => !!v || "Tiêu đề không được để trống"];

// Thuộc tính tính toán về chương & sách
const chapter = computed(() => lesson.value?.chapter);
const book = computed(() => chapter.value?.book);
const bookTitle = computed(() => book.value?.title || "");
const chapterTitle = computed(() => chapter.value?.title || "");
const chapterLessons = computed(() => chapter.value?.lessons || []);

const currentLessonIndex = computed(() => {
  if (!chapterLessons.value.length) return 0;
  const curId = Number(lessonId.value);
  const idx = chapterLessons.value.findIndex((l) => l.id === curId);
  return idx >= 0 ? idx : 0;
});

const prevLesson = computed(() => {
  const idx = currentLessonIndex.value;
  return idx > 0 ? chapterLessons.value[idx - 1] : null;
});

const nextLesson = computed(() => {
  const idx = currentLessonIndex.value;
  return idx < chapterLessons.value.length - 1
    ? chapterLessons.value[idx + 1]
    : null;
});

const questionCount = computed(() => lesson.value?.questions?.length || 0);

// Ước tính thời gian đọc bài học (~180 từ/phút)
const estimatedMinutes = computed(() => {
  if (!lesson.value?.content) return 1;
  const wordCount = lesson.value.content.trim().split(/\s+/).length;
  return Math.max(1, Math.ceil(wordCount / 160));
});

// Breadcrumbs items
const breadcrumbItems = computed(() => {
  const items = [
    { title: t("lesson.library"), kind: "library", disabled: false, href: "/" },
  ];
  if (book.value) {
    items.push({
      title: book.value.title,
      kind: "book",
      disabled: false,
      href: `/books/${book.value.id}`,
    });
  }
  items.push({
    title: lesson.value?.title || t("lesson.fallbackTitle"),
    kind: "lesson",
    disabled: true,
  });
  return items;
});

// PHÂN TÍCH NỘI DUNG BÀI HỌC THÀNH CÁC THẺ SƯ PHẠM (Pedagogical Parser)
const parsedSections = computed(() => {
  const text = lesson.value?.content;
  if (!text) return [];

  const headerRegex =
    /(?:^|\n+)(YÊU CẦU CẦN ĐẠT|NỘI DUNG BÀI HỌC|MỤC TIÊU(?: BÀI HỌC)?|OBJECTIVES|TỪ VỰNG(?: CẦN BIẾT)?|VOCABULARY|CÙNG HỌC|KHÁM PHÁ|LÝ THUYẾT|KIẾN THỨC MỚI|VÍ DỤ(?: MINH HỌA)?|EM GHI NHỚ|GHI NHỚ|TRỌNG TÂM|TỰ THỬ|LUYỆN TẬP|THỰC HÀNH|BÀI TẬP|VẬN DỤNG|PRACTICE)(?:\n+|$)/gi;

  const matches = [...text.matchAll(headerRegex)];

  if (!matches.length) {
    // Không có tiêu đề khối chuẩn -> hiển thị đoạn văn bài báo
    return [
      {
        id: "section-0",
        type: "theory",
        title: "Nội dung bài học",
        icon: "mdi-book-open-page-variant-outline",
        badgeColor: "primary",
        tag: "BÀI HỌC",
        paragraphs: parseContentBlocks(text),
      },
    ];
  }

  const sections = [];

  // Đoạn văn mở đầu trước tiêu đề đầu tiên (nếu có)
  const firstIndex = matches[0].index;
  if (firstIndex > 0) {
    const intro = text.substring(0, firstIndex).trim();
    if (intro) {
      sections.push({
        id: "section-intro",
        type: "theory",
        title: "Giới thiệu bài học",
        icon: "mdi-information-outline",
        badgeColor: "primary",
        tag: "MỞ ĐẦU",
        paragraphs: parseContentBlocks(intro),
      });
    }
  }

  for (let i = 0; i < matches.length; i++) {
    const currentMatch = matches[i];
    const rawHeader = currentMatch[1].trim().toUpperCase();
    const startIndex = currentMatch.index + currentMatch[0].length;
    const endIndex =
      i + 1 < matches.length ? matches[i + 1].index : text.length;
    const body = text.substring(startIndex, endIndex).trim();

    let type = "theory";
    let title = "Cùng học & Khám phá";
    let icon = "mdi-book-open-page-variant-outline";
    let badgeColor = "primary";
    let tag = "LÝ THUYẾT";

    if (
      rawHeader.includes("MỤC TIÊU") ||
      rawHeader.includes("YÊU CẦU CẦN ĐẠT") ||
      rawHeader.includes("OBJECTIVES")
    ) {
      type = "target";
      title = rawHeader.includes("YÊU CẦU CẦN ĐẠT")
        ? "Yêu cầu cần đạt"
        : "Mục tiêu bài học";
      icon = "mdi-target";
      badgeColor = "info";
      tag = "MỤC TIÊU";
    } else if (
      rawHeader.includes("TỪ VỰNG") ||
      rawHeader.includes("VOCABULARY")
    ) {
      type = "vocab";
      title = t("library.reading.vocabSectionTitle");
      icon = "mdi-cards-outline";
      badgeColor = "teal";
      tag = t("library.reading.vocabTag");
    } else if (rawHeader.includes("VÍ DỤ")) {
      type = "example";
      title = "Ví dụ minh họa";
      icon = "mdi-lightbulb-on-outline";
      badgeColor = "success";
      tag = "VÍ DỤ";
    } else if (
      rawHeader.includes("GHI NHỚ") ||
      rawHeader.includes("TRỌNG TÂM")
    ) {
      type = "remember";
      title = "Em ghi nhớ";
      icon = "mdi-pin-outline";
      badgeColor = "warning";
      tag = "TRỌNG TÂM";
    } else if (
      rawHeader.includes("TỰ THỬ") ||
      rawHeader.includes("LUYỆN TẬP") ||
      rawHeader.includes("THỰC HÀNH") ||
      rawHeader.includes("BÀI TẬP") ||
      rawHeader.includes("PRACTICE")
    ) {
      type = "practice";
      title = "Thử thách & Tự thử";
      icon = "mdi-rocket-launch-outline";
      badgeColor = "purple";
      tag = "THỰC HÀNH";
    }

    let vocabCards = null;
    let questionBody = body;
    let answerBlocks = null;

    if (questionBody) {
      const split = splitPracticeAnswerText(questionBody);
      if (split.answerText) {
        questionBody = split.questionText;
        answerBlocks = parseContentBlocks(split.answerText);
      }
      const parsedVocab = parseVocabulary(questionBody);
      if (parsedVocab.cards.length >= VOCAB_CONFIG.minCardsForCardView) {
        vocabCards = parsedVocab.cards;
      }
    }

    const sectionId = `section-${i}`;
    const blocks = questionBody ? parseContentBlocks(questionBody) : [];
    let subIdx = 0;
    for (const b of blocks) {
      if (b.type === "subheading") {
        b.id = `${sectionId}-sub-${subIdx++}`;
      }
    }

    sections.push({
      id: sectionId,
      type,
      title,
      icon,
      badgeColor,
      tag,
      vocabCards,
      answerBlocks,
      paragraphs: blocks,
    });
  }

  return sections;
});

const extractedFlashcards = computed(() =>
  extractFlashcardsFromLessonSections(parsedSections.value),
);

const showFlashcardModal = ref(false);
const flashcardDeckTitle = ref("");
const flashcardSubject = ref("");
const flashcardBaseSubjects = ref([]);
const flashcardBookSubjects = ref([]);
const flashcardDrafts = ref([]);
const savingFlashcards = ref(false);
const flashcardModalError = ref("");
const flashcardSubjectOptions = computed(() =>
  buildFlashcardSubjectOptions(
    flashcardBaseSubjects.value,
    flashcardBookSubjects.value,
    t,
    t("flashcards.noSubject"),
    flashcardSubject.value,
  ),
);

const selectedFlashcardCount = computed(
  () =>
    flashcardDrafts.value.filter(
      (c) => c.selected && c.front.trim() && c.back.trim(),
    ).length,
);

async function openFlashcardModal() {
  flashcardDeckTitle.value = lesson.value?.title || "";
  flashcardModalError.value = "";
  flashcardSubject.value = getSubjectOptionValue(
    book.value?.subject,
    buildFlashcardSubjectOptions(
      flashcardBaseSubjects.value,
      flashcardBookSubjects.value,
      t,
      t("flashcards.noSubject"),
      book.value?.subject || "",
    ),
  );
  flashcardDrafts.value = extractedFlashcards.value.map((c) => ({
    ...c,
    selected: true,
  }));
  showFlashcardModal.value = true;
  const initialSubject = flashcardSubject.value;
  try {
    const [subjects, configuredSubjects] = await Promise.all([
      api("/books/subjects"),
      fetchBaseSubjects(),
    ]);
    flashcardBookSubjects.value = Array.isArray(subjects) ? subjects : [];
    flashcardBaseSubjects.value = Array.isArray(configuredSubjects)
      ? configuredSubjects
      : [];
    if (flashcardSubject.value === initialSubject) {
      flashcardSubject.value = getSubjectOptionValue(
        book.value?.subject,
        flashcardSubjectOptions.value,
      );
    }
  } catch {
    flashcardModalError.value = t("flashcards.subjectsLoadError");
  }
}

async function saveFlashcardsFromLesson() {
  const cards = flashcardDrafts.value
    .filter((c) => c.selected && c.front.trim() && c.back.trim())
    .slice(0, 100)
    .map((c) => ({
      front: c.front.trim(),
      back: c.back.trim(),
      example: c.example.trim(),
    }));
  if (!cards.length) return;

  savingFlashcards.value = true;
  flashcardModalError.value = "";
  try {
    const created = await flashcardStore.createFromLesson({
      lessonId: Number(lessonId.value),
      title: flashcardDeckTitle.value.trim() || undefined,
      subject: flashcardSubject.value || null,
      cards,
    });
    showFlashcardModal.value = false;
    snackbar.value = {
      show: true,
      message: t("flashcards.fromLessonSuccess"),
      color: "primary",
      actionLabel: t("flashcards.fromLessonOpenDeck"),
      actionRoute: `/student/flashcards/decks/${created.id}`,
    };
  } catch (err) {
    flashcardModalError.value =
      err?.message || t("flashcards.fromLessonEmpty");
  } finally {
    savingFlashcards.value = false;
  }
}

const tocItems = computed(() => {
  const items = [];
  for (const s of parsedSections.value) {
    items.push({ id: s.id, title: s.title, level: 1 });
    for (const b of s.paragraphs || []) {
      if (b.type === "subheading" && b.id) {
        items.push({ id: b.id, title: b.content, level: 2 });
      }
    }
  }
  return items;
});

function scrollToSection(id) {
  const el = document.getElementById(id);
  if (!el) return;
  const reduced = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
  el.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "start" });
}

function parseContentBlocks(text) {
  const lines = text
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);
  const blocks = [];
  let index = 0;

  while (index < lines.length) {
    const line = lines[index];
    const image = line.match(/^!\[([^\]]*)\]\((https?:\/\/[^\s)]+)\)$/i);
    if (image) {
      blocks.push({ type: "image", alt: image[1], src: image[2] });
      index++;
      continue;
    }

    const step = line.match(/^Bước\s+\d+\s*[:.)-]\s*(.+)$/i);
    if (step) {
      const items = [];
      while (index < lines.length) {
        const match = lines[index].match(/^Bước\s+\d+\s*[:.)-]\s*(.+)$/i);
        if (!match) break;
        items.push(match[1]);
        index++;
      }
      blocks.push({ type: "steps", items });
      continue;
    }

    if (/^(?:[-*•▪]|–)\s+/.test(line)) {
      const items = [];
      while (index < lines.length && /^(?:[-*•▪]|–)\s+/.test(lines[index])) {
        items.push(lines[index].replace(/^(?:[-*•▪]|–)\s+/, ""));
        index++;
      }
      blocks.push({ type: "bullet-list", items });
      continue;
    }

    const callout = line.match(
      /^(Ví dụ(?:\s*\d+)?|Lưu ý|Ghi nhớ|Kết luận|Đáp số(?: gợi ý)?|Nhận xét|Chú ý|Mẹo làm bài|Cách làm)\s*[:：]\s*(.*)$/i,
    );
    if (callout) {
      blocks.push({ type: "callout", label: callout[1], content: callout[2] });
      index++;
      continue;
    }

    if (isLessonSubheading(line)) {
      blocks.push({
        type: "subheading",
        content: line.replace(/^#{1,3}\s*/, ""),
      });
      index++;
      continue;
    }

    if (/^\d+[.)]\s+/.test(line)) {
      const items = [];
      while (index < lines.length && /^\d+[.)]\s+/.test(lines[index])) {
        items.push(lines[index].replace(/^\d+[.)]\s+/, ""));
        index++;
      }
      blocks.push({ type: "steps", items });
      continue;
    }

    blocks.push({ type: "text", content: line.replace(/^\s*[-*•▪]\s+/, "") });
    index++;
  }

  return blocks;
}

function isLessonSubheading(line) {
  if (/^#{1,3}\s+\S/.test(line)) return true;
  if (/^(?:[IVX]+\.|[A-Z]\.)\s+/.test(line)) return true;
  if (line.length > 90 || /[.!?。]$/.test(line)) return false;
  const letters = line.replace(/[^\p{L}]/gu, "");
  return letters.length >= 4 && line === line.toLocaleUpperCase("vi-VN");
}

// Đồng bộ localStorage cũ lên server một lần
async function syncLegacyProgressOnce() {
  if (authStore.user?.role !== "STUDENT") return;
  const keys = [];
  const lessonIds = [];
  for (let i = 0; i < localStorage.length; i++) {
    const k = localStorage.key(i);
    if (k && k.startsWith("duckbear_completed_lesson_")) {
      keys.push(k);
      if (localStorage.getItem(k) === "true") {
        const id = Number(k.replace("duckbear_completed_lesson_", ""));
        if (Number.isInteger(id) && id > 0) lessonIds.push(id);
      }
    }
  }
  if (!keys.length) return;
  try {
    if (lessonIds.length) {
      await api("/lessons/progress/sync", {
        method: "POST",
        body: { lessonIds },
      });
    }
    keys.forEach((k) => localStorage.removeItem(k));
  } catch {
    // Giữ lại localStorage để thử lại lần sau
  }
}

// Lấy thông tin bài học
async function fetchLesson() {
  if ("speechSynthesis" in window) {
    window.speechSynthesis.cancel();
  }
  isLoading.value = true;
  resumePrompt.value = null;
  try {
    const data = await api(`/lessons/${lessonId.value}`);
    lesson.value = data;
    challengeCompleted.value = false;
    if (authStore.user?.role === "STUDENT") {
      await syncLegacyProgressOnce();
      try {
        const prog = await api(`/lessons/${lessonId.value}/progress`);
        isCompleted.value = Boolean(prog.completed);
      } catch {
        isCompleted.value = false;
      }
      if (!isCompleted.value) {
        try {
          const pos = await api(`/lessons/${lessonId.value}/position`);
          if (pos && pos.scrollPercent > 10 && pos.scrollPercent < 95) {
            resumePrompt.value = pos;
          }
        } catch {
          // Bỏ qua êm
        }
      }
    }
    await nextTick();
    setupSectionObserver();
    updateReadingProgress();
  } catch (err) {
    showNotice(err.message, "error");
  } finally {
    isLoading.value = false;
  }
}

// Chuyển bài học
function goToLesson(id) {
  if (id === Number(lessonId.value)) return;
  router.push(`/lessons/${id}`);
}

// Bật/tắt trạng thái hoàn thành
async function toggleCompleted() {
  if (completingLoading.value) return;
  completingLoading.value = true;
  try {
    if (isCompleted.value) {
      await api(`/lessons/${lessonId.value}/complete`, { method: "DELETE" });
      isCompleted.value = false;
    } else {
      const res = await api(`/lessons/${lessonId.value}/complete`, {
        method: "POST",
      });
      isCompleted.value = true;
      showNotice(t("library.completedToast"));
      if (res?.xpAwarded > 0 || res?.newBadges?.length) {
        gamificationStore.notifyXp(res.xpAwarded, res.newBadges);
        gamificationStore.loadMe();
      }
    }
  } catch (err) {
    showNotice(err?.message || "Error", "error");
  } finally {
    completingLoading.value = false;
  }
}

// ── Reading progress, TOC observer & Read position persistence ──
let rafId = null;
let savePosTimer = null;
let lastSavedPercent = 0;
let sectionObserver = null;

function computeScrollPercent() {
  const el = lessonContentRef.value;
  if (!el) return 0;
  const rect = el.getBoundingClientRect();
  const elTop = rect.top + window.scrollY;
  const elHeight = el.offsetHeight;
  const scrollable = Math.max(1, elHeight - window.innerHeight * 0.6);
  const passed = window.scrollY - elTop + window.innerHeight * 0.25;
  return Math.max(0, Math.min(100, Math.round((passed / scrollable) * 100)));
}

function updateReadingProgress() {
  readingPercent.value = computeScrollPercent();
  if (authStore.user?.role === "STUDENT" && lesson.value) {
    scheduleSavePosition();
  }
}

function onScroll() {
  if (rafId !== null) return;
  rafId = window.requestAnimationFrame(() => {
    rafId = null;
    updateReadingProgress();
  });
}

function scheduleSavePosition() {
  clearTimeout(savePosTimer);
  savePosTimer = setTimeout(() => {
    persistPosition(false);
  }, 1500);
}

function persistPosition(useKeepalive = false) {
  if (authStore.user?.role !== "STUDENT" || !lesson.value) return;
  const pct = readingPercent.value;
  if (pct <= 10) return;
  if (Math.abs(pct - lastSavedPercent) < 5) return;
  lastSavedPercent = pct;

  const payload = {
    scrollPercent: pct,
    sectionId: activeSectionId.value || undefined,
  };

  if (useKeepalive) {
    const token = localStorage.getItem("token");
    const baseUrl = import.meta.env.VITE_API_URL || "http://localhost:3000";
    try {
      fetch(`${baseUrl}/lessons/${lessonId.value}/position`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify(payload),
        keepalive: true,
      }).catch(() => {});
    } catch {
      // ignore
    }
    return;
  }

  api(`/lessons/${lessonId.value}/position`, {
    method: "PUT",
    body: payload,
  }).catch(() => {});
}

function onVisibilityOrPageHide(event) {
  if (document.visibilityState === "hidden" || event?.type === "pagehide") {
    persistPosition(true);
  }
}

function applyResume() {
  const pos = resumePrompt.value;
  resumePrompt.value = null;
  if (!pos) return;
  if (pos.sectionId && document.getElementById(pos.sectionId)) {
    scrollToSection(pos.sectionId);
    return;
  }
  const el = lessonContentRef.value;
  if (!el) return;
  const elTop = el.getBoundingClientRect().top + window.scrollY;
  const targetY = elTop + (el.offsetHeight * pos.scrollPercent) / 100 - 80;
  window.scrollTo({ top: Math.max(0, targetY), behavior: "smooth" });
}

function dismissResume() {
  resumePrompt.value = null;
}

function setupSectionObserver() {
  if (sectionObserver) {
    sectionObserver.disconnect();
    sectionObserver = null;
  }
  if (typeof IntersectionObserver === "undefined") return;
  const items = tocItems.value;
  if (items.length <= 1) return;

  sectionObserver = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          activeSectionId.value = entry.target.id;
        }
      }
    },
    { rootMargin: "-20% 0px -65% 0px", threshold: 0.05 },
  );

  for (const item of items) {
    const el = document.getElementById(item.id);
    if (el) sectionObserver.observe(el);
  }
}

function loadVoices() {
  if ("speechSynthesis" in window) {
    availableVoices.value = window.speechSynthesis.getVoices();
  }
}

// Mở dialog sửa bài học
function openEditModal() {
  if (!lesson.value) return;
  editForm.value = {
    title: lesson.value.title || "",
    content: lesson.value.content || "",
    orderIndex: lesson.value.orderIndex ?? 0,
  };
  showEditDialog.value = true;
}

// Chèn mẫu cấu trúc sư phạm nhanh
function insertTemplate(template) {
  if (editForm.value.content && !editForm.value.content.endsWith("\n\n")) {
    editForm.value.content += "\n\n";
  }
  editForm.value.content += template;
}

function insertImage() {
  const url = window.prompt("Dán đường dẫn ảnh công khai (https://):")?.trim();
  if (!url) return;
  try {
    const parsed = new URL(url);
    if (parsed.protocol !== "https:" && parsed.protocol !== "http:")
      throw new Error("Invalid URL");
    const alt =
      window.prompt("Mô tả ngắn cho ảnh (tùy chọn):")?.trim() || "Ảnh minh họa";
    insertTemplate(`![${alt.replace(/[\]\n]/g, "")}](${parsed.href})`);
  } catch {
    showNotice(
      "Đường dẫn ảnh không hợp lệ. Hãy dùng URL bắt đầu bằng http:// hoặc https://.",
      "error",
    );
  }
}

// Lưu cập nhật bài học
async function handleUpdateLesson() {
  const { valid } = await formRef.value.validate();
  if (!valid) return;

  isSubmitting.value = true;
  try {
    const payload = {
      title: editForm.value.title.trim(),
      content: editForm.value.content,
      orderIndex: Number(editForm.value.orderIndex) || 0,
    };

    const updated = await api(`/lessons/${lessonId.value}`, {
      method: "PATCH",
      body: payload,
    });

    // Cập nhật lại nội dung
    lesson.value = {
      ...lesson.value,
      ...updated,
    };
    showNotice("Cập nhật bài học thành công!");
    showEditDialog.value = false;
  } catch (err) {
    showNotice(err.message, "error");
  } finally {
    isSubmitting.value = false;
  }
}

function goBack() {
  if (book.value) {
    router.push(`/books/${book.value.id}`);
  } else {
    router.back();
  }
}

// Watch id thay đổi khi bấm bài trước / bài tiếp theo
watch(
  () => route.params.id,
  (newId) => {
    if (newId) fetchLesson();
  },
);

const ANNOTATION_COLOR_OPTIONS = [
  { value: "YELLOW", labelKey: "library.reading.annotations.colorYellow" },
  { value: "GREEN", labelKey: "library.reading.annotations.colorGreen" },
  { value: "BLUE", labelKey: "library.reading.annotations.colorBlue" },
  { value: "PINK", labelKey: "library.reading.annotations.colorPink" },
];

const lessonAnnotations = ref([]);
const showNotesDrawer = ref(false);
const selectionToolbar = ref({
  visible: false,
  top: 0,
  left: 0,
  draft: null,
});
const annotationDialogOpen = ref(false);
const editingAnnotation = ref(null);
const annotationForm = ref({ quote: "", color: "YELLOW", note: "" });
const savingAnnotation = ref(false);
const deleteAnnotationDialogOpen = ref(false);
const deletingAnnotation = ref(null);

const quoteFlashcardDialogOpen = ref(false);
const quoteFlashcardForm = ref({ front: "", back: "", deckId: "__new__" });
const quoteDecks = ref([]);
const savingQuoteFlashcard = ref(false);

const quoteDeckOptions = computed(() => [
  { id: "__new__", title: t("library.reading.annotations.flashcardNewDeck") },
  ...quoteDecks.value.map((d) => ({ id: d.id, title: d.title })),
]);

async function loadLessonAnnotations() {
  if (!authStore.isStudent || !lessonId.value) return;
  try {
    const data = await listLessonAnnotations(lessonId.value);
    lessonAnnotations.value = Array.isArray(data) ? data : [];
    const targetId = Number(route.query.annotationId);
    if (targetId) {
      const target = lessonAnnotations.value.find((a) => a.id === targetId);
      if (target) {
        nextTick(() => jumpToAnnotationInLesson(target));
      }
    }
  } catch {
    // ignore silently on initial load
  }
}

function getBlockTextByKey(blockKey) {
  const el = lessonContentRef.value?.querySelector(
    `[data-block-key="${blockKey}"]`,
  );
  return el?.textContent || "";
}

function isAnnotationOrphaned(ann) {
  const text = getBlockTextByKey(ann.blockKey);
  if (!text) return true;
  return !anchorAnnotation(text, ann);
}

function handleBlockSelection(event, sourceText) {
  if (!authStore.isStudent) return;
  const sel = window.getSelection();
  if (!sel || sel.isCollapsed || !sel.rangeCount) {
    selectionToolbar.value.visible = false;
    return;
  }

  const range = sel.getRangeAt(0);
  const startBlock =
    range.startContainer.nodeType === 1
      ? range.startContainer.closest?.("[data-block-key]")
      : range.startContainer.parentElement?.closest?.("[data-block-key]");
  const endBlock =
    range.endContainer.nodeType === 1
      ? range.endContainer.closest?.("[data-block-key]")
      : range.endContainer.parentElement?.closest?.("[data-block-key]");

  if (!startBlock || !endBlock || startBlock !== endBlock) {
    selectionToolbar.value.visible = false;
    snackbar.value = {
      show: true,
      message: t("library.reading.annotations.singleBlockHint"),
      color: "info",
    };
    return;
  }

  const blockKey = startBlock.getAttribute("data-block-key");
  const selectedText = sel.toString().trim();
  if (!selectedText || !blockKey) {
    selectionToolbar.value.visible = false;
    return;
  }

  const preRange = document.createRange();
  preRange.selectNodeContents(startBlock);
  preRange.setEnd(range.startContainer, range.startOffset);
  const startOffset = preRange.toString().length;
  const endOffset = startOffset + sel.toString().length;

  const built = buildAnnotationFromSelection(
    sourceText || startBlock.textContent || "",
    startOffset,
    endOffset,
  );
  if (!built) {
    selectionToolbar.value.visible = false;
    return;
  }

  const rect = range.getBoundingClientRect();
  selectionToolbar.value = {
    visible: true,
    top: Math.max(12, rect.top - 48),
    left: Math.max(12, Math.min(window.innerWidth - 280, rect.left)),
    draft: {
      ...built,
      blockKey,
    },
  };
}

async function createHighlightFromSelection(color) {
  const draft = selectionToolbar.value.draft;
  if (!draft) return;
  selectionToolbar.value.visible = false;
  window.getSelection()?.removeAllRanges();

  const tempId = -Date.now();
  const optimistic = { id: tempId, ...draft, color, note: null };
  lessonAnnotations.value = [...lessonAnnotations.value, optimistic];

  try {
    const saved = await createLessonAnnotation(lessonId.value, {
      ...draft,
      color,
    });
    lessonAnnotations.value = lessonAnnotations.value.map((a) =>
      a.id === tempId ? saved : a,
    );
  } catch (err) {
    lessonAnnotations.value = lessonAnnotations.value.filter(
      (a) => a.id !== tempId,
    );
    snackbar.value = {
      show: true,
      message: err?.message || t("library.reading.annotations.saveError"),
      color: "error",
    };
  }
}

function openNewNoteFromSelection() {
  const draft = selectionToolbar.value.draft;
  if (!draft) return;
  selectionToolbar.value.visible = false;
  window.getSelection()?.removeAllRanges();
  editingAnnotation.value = { ...draft, id: null };
  annotationForm.value = {
    quote: draft.quote,
    color: "YELLOW",
    note: "",
  };
  annotationDialogOpen.value = true;
}

function openAnnotationPopover(ann) {
  openAnnotationEditDialog(ann);
}

function openAnnotationEditDialog(ann) {
  editingAnnotation.value = ann;
  annotationForm.value = {
    quote: ann.quote,
    color: ann.color || "YELLOW",
    note: ann.note || "",
  };
  annotationDialogOpen.value = true;
}

async function saveAnnotationDialog() {
  if (savingAnnotation.value) return;
  savingAnnotation.value = true;
  try {
    if (editingAnnotation.value?.id) {
      const updated = await updateAnnotation(editingAnnotation.value.id, {
        color: annotationForm.value.color,
        note: annotationForm.value.note,
      });
      lessonAnnotations.value = lessonAnnotations.value.map((a) =>
        a.id === updated.id ? updated : a,
      );
    } else if (editingAnnotation.value) {
      const saved = await createLessonAnnotation(lessonId.value, {
        ...editingAnnotation.value,
        color: annotationForm.value.color,
        note: annotationForm.value.note,
      });
      lessonAnnotations.value = [...lessonAnnotations.value, saved];
    }
    annotationDialogOpen.value = false;
  } catch (err) {
    snackbar.value = {
      show: true,
      message: err?.message || t("library.reading.annotations.saveError"),
      color: "error",
    };
  } finally {
    savingAnnotation.value = false;
  }
}

function requestDeleteAnnotation(ann) {
  deletingAnnotation.value = ann;
  if (ann.note) {
    deleteAnnotationDialogOpen.value = true;
  } else {
    confirmDeleteAnnotation();
  }
}

async function confirmDeleteAnnotation() {
  const target = deletingAnnotation.value;
  if (!target) return;
  deleteAnnotationDialogOpen.value = false;
  annotationDialogOpen.value = false;
  const prev = lessonAnnotations.value;
  lessonAnnotations.value = lessonAnnotations.value.filter(
    (a) => a.id !== target.id,
  );
  try {
    await deleteAnnotation(target.id);
  } catch (err) {
    lessonAnnotations.value = prev;
    snackbar.value = {
      show: true,
      message: err?.message || t("library.reading.annotations.saveError"),
      color: "error",
    };
  } finally {
    deletingAnnotation.value = null;
  }
}

async function jumpToAnnotationInLesson(ann) {
  showNotesDrawer.value = false;
  // Auto-switch vocab section from card mode to list mode if needed
  const m = String(ann.blockKey || "").match(/^s(\d+)-/);
  if (m) {
    vocabListMode.value = { ...vocabListMode.value, [Number(m[1])]: true };
    await nextTick();
  }

  const targetEl =
    lessonContentRef.value?.querySelector(`[data-annotation-id="${ann.id}"]`) ||
    lessonContentRef.value?.querySelector(`[data-block-key="${ann.blockKey}"]`);

  if (targetEl) {
    const reduced =
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;
    targetEl.scrollIntoView({
      behavior: reduced ? "auto" : "smooth",
      block: "center",
    });
    targetEl.classList.add("annotation-pulse");
    setTimeout(() => targetEl.classList.remove("annotation-pulse"), 1600);
  }
}

async function openQuoteFlashcardModal() {
  const draft = selectionToolbar.value.draft;
  if (!draft) return;
  selectionToolbar.value.visible = false;
  window.getSelection()?.removeAllRanges();
  quoteFlashcardForm.value = {
    front: draft.quote.slice(0, 500),
    back: "",
    deckId: "__new__",
  };
  quoteFlashcardDialogOpen.value = true;
  try {
    const decks = await listFlashcardDecks();
    quoteDecks.value = Array.isArray(decks) ? decks : [];
  } catch {
    quoteDecks.value = [];
  }
}

async function saveQuoteFlashcard() {
  if (savingQuoteFlashcard.value) return;
  savingQuoteFlashcard.value = true;
  try {
    let deckId = quoteFlashcardForm.value.deckId;
    if (deckId === "__new__") {
      const deck = await createFlashcardDeck({
        title: lesson.value?.title || "Flashcards",
        subject: book.value?.subject || undefined,
      });
      deckId = deck.id;
    }
    await addFlashcards(deckId, [
      {
        front: quoteFlashcardForm.value.front.trim(),
        back: quoteFlashcardForm.value.back.trim(),
      },
    ]);
    quoteFlashcardDialogOpen.value = false;
    snackbar.value = {
      show: true,
      message: t("library.reading.annotations.flashcardSaved"),
      color: "primary",
    };
  } catch (err) {
    snackbar.value = {
      show: true,
      message: err?.message || t("library.reading.annotations.saveError"),
      color: "error",
    };
  } finally {
    savingQuoteFlashcard.value = false;
  }
}

onMounted(() => {
  fetchLesson();
  if (authStore.isStudent) {
    loadLessonAnnotations();
  }
  loadVoices();
  if ("speechSynthesis" in window) {
    window.speechSynthesis.onvoiceschanged = loadVoices;
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("pagehide", onVisibilityOrPageHide);
  document.addEventListener("visibilitychange", onVisibilityOrPageHide);
});

onBeforeUnmount(() => {
  if ("speechSynthesis" in window) {
    window.speechSynthesis.cancel();
    window.speechSynthesis.onvoiceschanged = null;
  }
  window.removeEventListener("scroll", onScroll);
  window.removeEventListener("pagehide", onVisibilityOrPageHide);
  document.removeEventListener("visibilitychange", onVisibilityOrPageHide);
  if (rafId !== null) window.cancelAnimationFrame(rafId);
  clearTimeout(savePosTimer);
  if (sectionObserver) sectionObserver.disconnect();
});
</script>

<style scoped>
.min-vh-100 {
  min-height: 100vh;
}

.hover-link:hover {
  text-decoration: underline;
  cursor: pointer;
}

.lesson-navigation {
  width: 100%;
  min-width: 0;
}

.lesson-breadcrumbs {
  flex: 1 1 auto;
  min-width: 0;
  max-width: calc(100% - 285px);
}

.lesson-breadcrumbs :deep(.v-breadcrumbs-item) {
  min-width: 0;
}

.lesson-crumb-label {
  display: block;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.lesson-crumb-library {
  max-width: 145px;
}

.lesson-crumb-book {
  max-width: 150px;
}

.lesson-crumb-lesson {
  display: -webkit-box;
  max-width: 250px;
  white-space: normal;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 2;
}

@media (min-width: 601px) and (max-width: 900px) {
  .lesson-navigation {
    flex-direction: column !important;
    align-items: stretch !important;
  }

  .lesson-breadcrumbs {
    max-width: 100%;
  }
}

/* Hero card bài giảng */
.lesson-hero-card {
  border: 1px solid #e2edfa !important;
  box-shadow: 0 8px 24px rgba(47, 124, 246, 0.05) !important;
}

/* Bộ điều chỉnh cỡ chữ */
.font-size-control {
  background: #f0f4fa;
}

.font-size-btn {
  border: none;
  background: transparent;
  color: #475467;
  font-weight: 700;
  font-size: 0.8rem;
  padding: 3px 8px;
  border-radius: 999px;
  cursor: pointer;
  transition: all 0.2s ease;
}

.font-size-btn.active {
  background: #ffffff;
  color: #2f7cf6;
  box-shadow: 0 2px 6px rgba(47, 124, 246, 0.15);
}

/* Cỡ chữ bài học */
.font-size-sm .section-paragraph {
  font-size: 0.95rem;
  line-height: 1.75;
}

.font-size-sm
  :is(
    .lesson-bullet-list li,
    .lesson-step-text,
    .lesson-callout > span:last-child
  ) {
  font-size: 0.95rem;
  line-height: 1.75;
}

.font-size-md .section-paragraph {
  font-size: 1.05rem;
  line-height: 1.85;
}

.font-size-md
  :is(
    .lesson-bullet-list li,
    .lesson-step-text,
    .lesson-callout > span:last-child
  ) {
  font-size: 1.05rem;
  line-height: 1.85;
}

.font-size-lg .section-paragraph {
  font-size: 1.18rem;
  line-height: 1.95;
}

.font-size-lg
  :is(
    .lesson-bullet-list li,
    .lesson-step-text,
    .lesson-callout > span:last-child
  ) {
  font-size: 1.18rem;
  line-height: 1.95;
}

.lesson-subheading {
  margin: 1.4rem 0 0.65rem;
  padding-left: 0.8rem;
  border-left: 4px solid #2f7cf6;
  color: #173b70;
  font-size: 1rem;
  font-weight: 800;
  line-height: 1.5;
}

.lesson-list {
  display: grid;
  gap: 0.55rem;
  margin: 0.8rem 0 1rem;
  padding: 0;
  list-style: none;
}

.lesson-bullet-list li {
  position: relative;
  padding: 0.7rem 0.9rem 0.7rem 2.25rem;
  border: 1px solid #e2edfa;
  border-radius: 12px;
  background: rgba(255, 255, 255, 0.76);
  color: #344054;
  line-height: 1.65;
}

.lesson-bullet-list li::before {
  position: absolute;
  top: 1.12rem;
  left: 0.95rem;
  width: 0.48rem;
  height: 0.48rem;
  border-radius: 50%;
  background: #2f7cf6;
  content: "";
}

.lesson-steps {
  display: grid;
  gap: 0.55rem;
  margin: 0.9rem 0 1.1rem;
}

.lesson-step {
  position: relative;
  display: grid;
  grid-template-columns: 2rem minmax(0, 1fr);
  gap: 0.75rem;
  align-items: start;
}

.lesson-step:not(:last-child)::after {
  position: absolute;
  top: 2rem;
  bottom: -0.65rem;
  left: 0.94rem;
  width: 2px;
  background: #cfe0ff;
  content: "";
}

.lesson-step-number {
  z-index: 1;
  display: grid;
  width: 2rem;
  height: 2rem;
  place-items: center;
  border: 1px solid #cfe0ff;
  border-radius: 50%;
  background: #eaf2ff;
  color: #175cd3;
  font-size: 0.85rem;
  font-weight: 800;
}

.lesson-step-text {
  padding: 0.2rem 0 0.65rem;
  color: #344054;
  line-height: 1.7;
}

.lesson-callout {
  display: grid;
  gap: 0.25rem;
  margin: 0.85rem 0 1rem;
  padding: 0.85rem 1rem;
  border: 1px solid #b9e6d2;
  border-left: 4px solid #2bc48a;
  border-radius: 12px;
  background: #f2fbf7;
  color: #175c43;
  line-height: 1.7;
}

.lesson-callout-label {
  color: #087443;
  font-size: 0.78rem;
  font-weight: 800;
  letter-spacing: 0.03em;
  text-transform: uppercase;
}

/* CÁC THẺ HỌC TẬP SƯ PHẠM (Pedagogical Cards) */
.pedagogical-card {
  border-radius: 20px;
  padding: 24px 28px;
  transition:
    transform 0.2s ease,
    box-shadow 0.2s ease;
}

.pedagogical-card:hover {
  transform: translateY(-2px);
}

/* 1. Thẻ Mục Tiêu */
.section-target {
  background: #f0f7ff;
  border: 1.5px solid #d4e8fc;
  box-shadow: 0 4px 16px rgba(47, 124, 246, 0.04);
}
.section-target .section-title {
  color: #175cd3;
}
.section-target .section-paragraph {
  color: #1e3a5f;
  font-weight: 500;
}

/* 2. Thẻ Cùng Học & Khám Phá */
.section-theory {
  background: #ffffff;
  border: 1.5px solid #e2edfa;
  box-shadow: 0 6px 20px rgba(47, 124, 246, 0.05);
}
.section-theory .section-title {
  color: #2f7cf6;
}
.section-theory .section-paragraph {
  color: #1d2939;
}

/* 3. Thẻ Ví Dụ Minh Họa */
.section-example {
  background: #f0fdf4;
  border: 1.5px solid #bbf7d0;
  box-shadow: 0 4px 16px rgba(43, 196, 138, 0.04);
}
.section-example .section-title {
  color: #027a48;
}
.section-example .section-paragraph {
  color: #054f31;
}

/* 4. Thẻ Em Ghi Nhớ */
.section-remember {
  background: #fffdf5;
  border: 2px solid #fde68a;
  box-shadow: 0 6px 24px rgba(255, 176, 32, 0.1);
}
.section-remember .section-title {
  color: #b54708;
}
.section-remember .section-paragraph {
  color: #712b08;
  font-weight: 600;
}

/* 5. Thẻ Thử Thách & Tự Thử */
.section-practice {
  background: #faf5ff;
  border: 1.5px solid #e9d5ff;
  box-shadow: 0 4px 16px rgba(124, 92, 252, 0.05);
}
.section-practice .section-title {
  color: #6941c6;
}
.section-practice .section-paragraph {
  color: #381a78;
}

.lesson-image-block {
  margin-inline: auto;
  max-width: 720px;
  text-align: center;
}

.lesson-image-block img {
  display: block;
  max-width: 100%;
  max-height: 440px;
  height: auto;
  margin-inline: auto;
  border-radius: 14px;
  object-fit: contain;
  box-shadow: 0 8px 24px rgba(30, 64, 120, 0.12);
}

.lesson-image-block figcaption {
  margin-top: 8px;
  color: #667085;
  font-size: 0.875rem;
}

.challenge-action {
  background: #f3e8ff;
  border: 1px solid #d8b4fe;
  transition: all 0.25s ease;
}

.challenge-done {
  background: #e9d5ff;
  border-color: #c084fc;
}

/* Bottom Pager */
.bottom-pager-card {
  border: 1px solid #e2edfa !important;
  box-shadow: 0 6px 20px rgba(47, 124, 246, 0.05) !important;
}

.btn-shub-primary {
  background: linear-gradient(135deg, #2f7cf6 0%, #1f5fd0 100%) !important;
  color: #ffffff !important;
  box-shadow: 0 6px 16px rgba(47, 124, 246, 0.25) !important;
}

.btn-shub-primary:hover {
  transform: translateY(-1px);
  box-shadow: 0 8px 22px rgba(47, 124, 246, 0.35) !important;
}

.lesson-next-wrap {
  display: flex;
  justify-content: flex-end;
}

.lesson-next-btn {
  min-height: 68px !important;
  max-width: 540px;
  border-radius: 18px !important;
  text-align: left;
  white-space: normal;
}

.lesson-next-copy {
  display: flex;
  min-width: 0;
  flex: 1;
  flex-direction: column;
  align-items: flex-start;
  line-height: 1.3;
}

.lesson-next-label {
  font-size: 0.72rem;
  font-weight: 600;
  opacity: 0.82;
}

.lesson-next-title {
  display: -webkit-box;
  overflow: hidden;
  width: 100%;
  font-size: 0.95rem;
  font-weight: 700;
  text-overflow: ellipsis;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 2;
}

.lesson-next-icon {
  flex: 0 0 auto;
  margin-inline-start: 12px;
}

.bg-shub-empty {
  border: 1.5px dashed #d4e5fa;
}

/* Animation */
.fade-in-up {
  animation: fadeInUp 0.3s ease-out;
}

@keyframes fadeInUp {
  from {
    opacity: 0;
    transform: translateY(12px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

@media (max-width: 600px) {
  .lesson-breadcrumbs {
    max-width: 100%;
  }

  .lesson-crumb-lesson {
    max-width: min(250px, calc(100vw - 72px));
  }

  .lesson-next-wrap {
    justify-content: stretch;
  }

  .lesson-next-btn {
    max-width: none;
  }

  .pedagogical-card {
    padding: 18px 16px;
    border-radius: 16px;
  }

  .lesson-bullet-list li {
    padding: 0.65rem 0.75rem 0.65rem 1.9rem;
  }

  .lesson-bullet-list li::before {
    left: 0.75rem;
  }

  .lesson-step {
    grid-template-columns: 1.8rem minmax(0, 1fr);
    gap: 0.6rem;
  }

  .lesson-step-number {
    width: 1.8rem;
    height: 1.8rem;
  }

  .lesson-step:not(:last-child)::after {
    top: 1.8rem;
    left: 0.85rem;
  }

  .lesson-callout {
    padding: 0.75rem 0.85rem;
  }
}
/* ── Reading progress bar ── */
.reading-progress-bar-wrap {
  position: fixed;
  top: 64px;
  left: 0;
  right: 0;
  height: 4px;
  background: rgba(var(--v-theme-primary), 0.12);
  z-index: 900;
}
.reading-progress-bar-fill {
  height: 100%;
  background: rgb(var(--v-theme-primary));
  transition: width 0.15s ease-out;
}
@media (prefers-reduced-motion: reduce) {
  .reading-progress-bar-fill {
    transition: none;
  }
}

/* ── 2-column layout (desktop >= 1280px) ── */
.lesson-layout-grid {
  display: flex;
  align-items: flex-start;
  gap: 24px;
}
.lesson-main-column {
  flex: 1;
  min-width: 0;
  max-width: 820px;
  margin: 0 auto;
}
.lesson-toc-column {
  width: 240px;
  flex-shrink: 0;
}
.lesson-toc-sticky {
  position: sticky;
  top: 88px;
}
.toc-list {
  list-style: none;
  padding: 0;
  margin: 0;
  display: flex;
  flex-direction: column;
  gap: 4px;
}
.toc-link {
  display: block;
  padding: 6px 10px;
  border-radius: 8px;
  font-size: 0.85rem;
  font-weight: 500;
  color: rgba(var(--v-theme-on-surface), 0.72);
  text-decoration: none;
  transition: background 0.15s, color 0.15s;
}
.toc-link:hover {
  background: rgba(var(--v-theme-primary), 0.06);
  color: rgb(var(--v-theme-primary));
}
.toc-link--active {
  background: rgba(var(--v-theme-primary), 0.1);
  color: rgb(var(--v-theme-primary));
  font-weight: 700;
}
.toc-link--sub {
  padding-left: 22px;
  font-size: 0.8rem;
  opacity: 0.9;
}

/* ── Vocabulary flip cards ── */
.vocab-card {
  perspective: 1000px;
  min-height: 120px;
  cursor: pointer;
  outline: none;
}
.vocab-card:focus-visible .vocab-card-face {
  box-shadow: 0 0 0 3px rgba(var(--v-theme-primary), 0.35);
}
.vocab-card-inner {
  position: relative;
  width: 100%;
  min-height: 120px;
  transition: transform 0.45s;
  transform-style: preserve-3d;
}
.vocab-card--flipped .vocab-card-inner {
  transform: rotateY(180deg);
}
.vocab-card-face {
  position: absolute;
  inset: 0;
  backface-visibility: hidden;
  border-radius: 14px;
  border: 1.5px solid rgba(var(--v-theme-primary), 0.18);
  background: #ffffff;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
}
.vocab-card-back {
  transform: rotateY(180deg);
  background: #f0f7ff;
  justify-content: center;
}
@media (prefers-reduced-motion: reduce) {
  .vocab-card-inner {
    transition: none;
    transform-style: flat;
  }
  .vocab-card--flipped .vocab-card-inner {
    transform: none;
  }
  .vocab-card--flipped .vocab-card-front {
    display: none;
  }
  .vocab-card-back {
    transform: none;
    display: none;
  }
  .vocab-card--flipped .vocab-card-back {
    display: flex;
  }
}
.annotation-floating-toolbar {
  position: fixed;
  z-index: 2500;
  border: 1px solid #dce6f5;
  background: #ffffff;
}

.lesson-notes-drawer {
  position: fixed !important;
  top: 70px !important;
  height: calc(100vh - 70px) !important;
  height: calc(100dvh - 70px) !important;
}

.color-dot {
  display: inline-block;
  width: 16px;
  height: 16px;
  border-radius: 50%;
}

.color-dot-yellow {
  background-color: #facc15;
}

.color-dot-green {
  background-color: #4ade80;
}

.color-dot-blue {
  background-color: #60a5fa;
}

.color-dot-pink {
  background-color: #f472b6;
}

.annotation-pulse {
  outline: 2px solid #1f5fd0;
  outline-offset: 2px;
  transition: outline-color 0.4s ease;
}
</style>
