package main

import (
	"bytes"
	"image"
	_ "image/jpeg"
	_ "image/png"
	"io"
	"net/http"
	"strings"
	"time"

	"github.com/gin-gonic/gin"
	"github.com/google/uuid"
	"gorm.io/gorm"
)

const maxBugImage = 5 << 20

func readBugImage(c *gin.Context) ([]byte, error) {
	if err := c.Request.ParseMultipartForm(maxBugImage); err != nil {
		return nil, err
	}
	files := c.Request.MultipartForm.File["image"]
	if len(files) != 1 || files[0].Size > maxBugImage {
		return nil, http.ErrMissingFile
	}
	file, err := files[0].Open()
	if err != nil {
		return nil, err
	}
	defer file.Close()
	data, err := io.ReadAll(file)
	if err != nil {
		return nil, err
	}
	config, format, err := image.DecodeConfig(bytes.NewReader(data))
	if err != nil || (format != "png" && format != "jpeg") || int64(config.Width)*int64(config.Height) > 24000000 {
		return nil, image.ErrFormat
	}
	if _, _, err := image.Decode(bytes.NewReader(data)); err != nil {
		return nil, err
	}
	return data, nil
}

func HandleBugImage(db *gorm.DB) gin.HandlerFunc {
	return func(c *gin.Context) {
		role := c.GetString("role")
		if role != "teacher" && role != "admin" {
			c.AbortWithStatus(http.StatusForbidden)
			return
		}
		var report BugReport
		result := db.Select("image").Where("id = ?", c.Param("id")).Limit(1).Find(&report)
		if result.Error != nil {
			c.AbortWithStatus(http.StatusInternalServerError)
			return
		}
		if len(report.Image) == 0 {
			c.AbortWithStatus(http.StatusNotFound)
			return
		}
		c.Header("Cache-Control", "private, no-store")
		c.Header("X-Content-Type-Options", "nosniff")
		c.Data(http.StatusOK, http.DetectContentType(report.Image), report.Image)
	}
}

func HandleCreateBugReport(db *gorm.DB) gin.HandlerFunc {
	return func(c *gin.Context) {
		var req struct {
			ReporterName string `json:"reporterName" binding:"required"`
			Description  string `json:"description" binding:"required"`
		}

		var attachment []byte
		c.Request.Body = http.MaxBytesReader(c.Writer, c.Request.Body, maxBugImage+(128<<10))
		if c.ContentType() == "multipart/form-data" {
			var err error
			attachment, err = readBugImage(c)
			if err != nil {
				c.JSON(http.StatusBadRequest, gin.H{"error": "Vui lòng gửi một ảnh PNG hoặc JPEG hợp lệ, tối đa 5 MB và 24 megapixel."})
				return
			}
			req.ReporterName = c.PostForm("reporterName")
			req.Description = c.PostForm("description")
		} else if err := c.ShouldBindJSON(&req); err != nil {
			c.JSON(http.StatusBadRequest, gin.H{"error": "Dữ liệu báo lỗi không hợp lệ"})
			return
		}
		if strings.TrimSpace(req.ReporterName) == "" || strings.TrimSpace(req.Description) == "" {
			c.JSON(http.StatusBadRequest, gin.H{"error": "Thiếu tên người gửi hoặc nội dung báo lỗi"})
			return
		}

		userIDVal, exists := c.Get("userID")
		var userID *string
		if exists {
			uid := userIDVal.(string)
			userID = &uid
		}

		bug := BugReport{
			Image:        attachment,
			ID:           uuid.New().String(),
			UserID:       userID,
			ReporterName: req.ReporterName,
			Description:  req.Description,
			CreatedAt:    time.Now(),
		}

		if err := db.Create(&bug).Error; err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{"error": "Không thể lưu báo cáo lỗi: " + err.Error()})
			return
		}

		c.JSON(http.StatusCreated, gin.H{"message": "Gửi báo cáo lỗi thành công! Cảm ơn bạn."})
	}
}

func HandleGetBugReports(db *gorm.DB) gin.HandlerFunc {
	return func(c *gin.Context) {
		roleVal, _ := c.Get("role")
		if roleVal.(string) != "teacher" && roleVal.(string) != "admin" {
			c.JSON(http.StatusForbidden, gin.H{"error": "Chỉ quản trị viên mới được xem báo cáo lỗi"})
			return
		}

		type BugReportItem struct {
			HasImage     bool      `json:"hasImage"`
			ID           string    `json:"id"`
			UserID       *string   `json:"userId"`
			ReporterName string    `json:"reporterName"`
			Description  string    `json:"description"`
			CreatedAt    time.Time `json:"createdAt"`
			Username     *string   `json:"username"`
			UserRole     *string   `json:"userRole"`
			AvatarURL    *string   `json:"avatarUrl"`
			Grade        *string   `json:"grade"`
			Email        *string   `json:"email"`
		}

		var reports []BugReportItem
		err := db.Model(&BugReport{}).
			Select("bug_reports.id, bug_reports.user_id, bug_reports.reporter_name, bug_reports.description, bug_reports.created_at, bug_reports.image IS NOT NULL AS has_image, profiles.username as username, profiles.role as user_role, profiles.avatar_url as avatar_url, profiles.grade as grade, users.email as email").
			Joins("left join profiles on profiles.id = bug_reports.user_id").
			Joins("left join users on users.id = bug_reports.user_id").
			Order("bug_reports.created_at desc").
			Scan(&reports).Error

		if err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{"error": "Không thể lấy danh sách báo cáo lỗi: " + err.Error()})
			return
		}

		c.JSON(http.StatusOK, reports)
	}
}

func HandleDeleteBugReport(db *gorm.DB) gin.HandlerFunc {
	return func(c *gin.Context) {
		roleVal, _ := c.Get("role")
		if roleVal.(string) != "teacher" && roleVal.(string) != "admin" {
			c.JSON(http.StatusForbidden, gin.H{"error": "Chỉ quản trị viên mới có quyền xóa báo cáo lỗi"})
			return
		}

		bugID := c.Param("id")
		if bugID == "" {
			c.JSON(http.StatusBadRequest, gin.H{"error": "Thiếu mã báo cáo lỗi cần xóa"})
			return
		}

		if err := db.Where("id = ?", bugID).Delete(&BugReport{}).Error; err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{"error": "Lỗi xóa báo cáo lỗi: " + err.Error()})
			return
		}

		c.JSON(http.StatusOK, gin.H{"message": "Đã xóa báo cáo lỗi thành công!"})
	}
}
