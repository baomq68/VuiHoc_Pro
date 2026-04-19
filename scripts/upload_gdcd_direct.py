import json
import requests
import sys
from config import get_gas_url

# JSON Data
data = [
  {
    "subjectId": "SUB06",
    "examPeriodId": "EP04",
    "teacherId": "T001",
    "type": "multiple_choice",
    "questionText": "Những hiện tượng tự nhiên có thể gây tổn thất về người, tài sản, môi trường, điều kiện sống và gián đoạn các hoạt động kinh tế, xã hội là tình huống nguy hiểm từ:",
    "options": [
      { "text": "con người.", "isCorrect": False },
      { "text": "ô nhiễm.", "isCorrect": False },
      { "text": "tự nhiên.", "isCorrect": True },
      { "text": "xã hội.", "isCorrect": False }
    ],
    "explanation": "Tình huống nguy hiểm từ tự nhiên bao gồm các hiện tượng như bão, lũ lụt, động đất... gây thiệt hại nghiêm trọng.",
    "hint": "Chú ý từ 'hiện tượng tự nhiên' trong câu hỏi.",
    "difficulty": "easy",
    "status": "active"
  },
  {
    "subjectId": "SUB06",
    "examPeriodId": "EP04",
    "teacherId": "T001",
    "type": "multiple_choice",
    "questionText": "Ý nào sau đây không phản ánh hậu quả của các tình huống nguy hiểm do thiên nhiên gây ra?",
    "options": [
      { "text": "Làm tăng nguy cơ tai nạn, thương vong.", "isCorrect": False },
      { "text": "Gây thiệt hại về nhà cửa, tài sản.", "isCorrect": False },
      { "text": "Khiến đời sống người dân gặp khó khăn.", "isCorrect": False },
      { "text": "Giúp con người an tâm hơn về an toàn.", "isCorrect": True }
    ],
    "explanation": "Tình huống thiên nhiên nguy hiểm luôn mang lại rủi ro, không thể giúp con người an tâm.",
    "hint": "Hậu quả luôn mang lại điều xấu, không thể là điều tốt.",
    "difficulty": "easy",
    "status": "active"
  },
  {
    "subjectId": "SUB06",
    "examPeriodId": "EP04",
    "teacherId": "T001",
    "type": "multiple_choice",
    "questionText": "Hành động nào sau đây thể hiện sự tiết kiệm?",
    "options": [
      { "text": "Tiết kiệm tiền để mua sách.", "isCorrect": True },
      { "text": "Bật đèn sáng khắp nhà cho đẹp.", "isCorrect": False },
      { "text": "Vứt rác bừa bãi tại nơi công cộng.", "isCorrect": False },
      { "text": "Khai thác tài nguyên khoáng sản bừa bãi.", "isCorrect": False }
    ],
    "explanation": "Dành dụm tiền cho mục đích học tập mua sách là một hành động tiết kiệm cụ thể và có ích.",
    "hint": "Tìm hành động mang lại lợi ích lâu dài và bảo vệ tài nguyên.",
    "difficulty": "easy",
    "status": "active"
  },
  {
    "subjectId": "SUB06",
    "examPeriodId": "EP04",
    "teacherId": "T001",
    "type": "multiple_choice",
    "questionText": "Người dân của một nước, có các quyền và nghĩa vụ theo pháp luật qui định được gọi là:",
    "options": [
      { "text": "công dân.", "isCorrect": True },
      { "text": "công nhân.", "isCorrect": False },
      { "text": "dân cư.", "isCorrect": False },
      { "text": "cư dân.", "isCorrect": False }
    ],
    "explanation": "Công dân là danh từ chỉ người dân một nước được pháp luật quy định các quyền và nghĩa vụ cụ thể.",
    "hint": "Đây là khái niệm về mối quan hệ giữa người và Nhà nước.",
    "difficulty": "easy",
    "status": "active"
  },
  {
    "subjectId": "SUB06",
    "examPeriodId": "EP04",
    "teacherId": "T001",
    "type": "multiple_choice",
    "questionText": "Nội dung nào dưới đây thuộc nhóm quyền dân sự của công dân Việt Nam?",
    "options": [
      { "text": "Quyền tự do đi lại và cư trú.", "isCorrect": True },
      { "text": "Quyền tự do kinh doanh.", "isCorrect": False },
      { "text": "Quyền được chăm sóc sức khỏe.", "isCorrect": False },
      { "text": "Quyền được đảm bảo an sinh xã hội.", "isCorrect": False }
    ],
    "explanation": "Quyền tự do đi lại và cư trú là quyền dân sự cơ bản của mỗi công dân Việt Nam theo quy định pháp luật.",
    "hint": "Dân sự liên quan sâu sát đến tự do cá nhân và quyền cư ngụ.",
    "difficulty": "medium",
    "status": "active"
  },
  {
    "subjectId": "SUB06",
    "examPeriodId": "EP04",
    "teacherId": "T001",
    "type": "multiple_choice",
    "questionText": "Việc làm nào sau đây không đúng với quyền trẻ em?",
    "options": [
      { "text": "Khai sinh cho trẻ em.", "isCorrect": False },
      { "text": "Tổ chức tiêm vacxin cho trẻ em.", "isCorrect": False },
      { "text": "Lợi dụng trẻ để buôn bán ma túy.", "isCorrect": True },
      { "text": "Trẻ em được bày tỏ ý kiến và hội họp.", "isCorrect": False }
    ],
    "explanation": "Buôn bán ma túy là vi phạm pháp luật và lợi dụng trẻ em là sự xâm phạm nặng nề vào quyền và sự phát triển của trẻ em.",
    "hint": "Tìm hành vi vi phạm pháp luật nghiêm trọng nhất.",
    "difficulty": "easy",
    "status": "active"
  },
  {
    "subjectId": "SUB06",
    "examPeriodId": "EP04",
    "teacherId": "T001",
    "type": "multiple_choice",
    "questionText": "Hà 12 tuổi muốn tham gia đội múa ở trường. Giáo viên yêu cầu Hà ở lại học thêm môn Toán. Hà nói: 'Mình là trẻ em, nên được tham gia hoạt động yêu thích'. Quyền nào của trẻ em liên quan đến việc Hà muốn tham gia đội múa?",
    "options": [
      { "text": "Quyền được sống.", "isCorrect": False },
      { "text": "Quyền được phát triển.", "isCorrect": False },
      { "text": "Quyền được bảo vệ.", "isCorrect": False },
      { "text": "Quyền được tham gia.", "isCorrect": True }
    ],
    "explanation": "Quyền được tham gia cho phép trẻ em tự do vui chơi, sinh hoạt văn hóa và tham gia các hoạt động bổ ích.",
    "hint": "Từ khóa 'tham gia đội múa'.",
    "difficulty": "medium",
    "status": "active"
  },
  {
    "subjectId": "SUB06",
    "examPeriodId": "EP04",
    "teacherId": "T001",
    "type": "multiple_choice",
    "questionText": "Hà có thể thực hiện quyền của mình mà vẫn tôn trọng người lớn bằng cách nào sau đây?",
    "options": [
      { "text": "Tham gia đội múa sau giờ học hoặc cuối tuần.", "isCorrect": True },
      { "text": "Bỏ học Toán để tập trung đội múa.", "isCorrect": False },
      { "text": "Cãi lại giáo viên để được tham gia ngay.", "isCorrect": False },
      { "text": "Không tham gia đội múa nữa.", "isCorrect": False }
    ],
    "explanation": "Cách giải quyết hài hòa nhất là tham gia ngoại khóa ngoài giờ học tập chính khóa mà không ảnh hưởng tới người khác.",
    "hint": "Tìm cách giải quyết dung hòa cảm xúc và hiệu quả thời gian.",
    "difficulty": "easy",
    "status": "active"
  },
  # True/False structured optimally
  {
    "subjectId": "SUB06",
    "examPeriodId": "EP04",
    "teacherId": "T001",
    "type": "true_false",
    "questionText": "Tình huống: An sinh ra ở Việt Nam và cả nhà định cư ở nước ngoài. An vẫn muốn gìn giữ văn hóa. Nhận định sau đúng hay sai: An là công dân Việt Nam nên có quyền tự do đi lại và cư trú trong nước.",
    "options": [
      { "text": "Đúng", "isCorrect": True },
      { "text": "Sai", "isCorrect": False }
    ],
    "explanation": "Công dân Việt Nam tự nhiên có quyền quy định trong luật tại quốc gia mình bất kể sinh sống ra sao.",
    "hint": "Bất kỳ ai mang quốc tịch Việt Nam đều giữ quyền cơ bản.",
    "difficulty": "easy",
    "status": "active"
  },
  {
    "subjectId": "SUB06",
    "examPeriodId": "EP04",
    "teacherId": "T001",
    "type": "true_false",
    "questionText": "Tình huống: An sinh ra ở Việt Nam và định cư nước ngoài. Nhận định sau đây đúng hay sai: Vì sống ở nước ngoài, An không phải thực hiện nghĩa vụ với Nhà nước Việt Nam.",
    "options": [
      { "text": "Đúng", "isCorrect": False },
      { "text": "Sai", "isCorrect": True }
    ],
    "explanation": "Đã là công dân thì có nghĩa vụ với Nhà nước.",
    "hint": "Mọi công dân đều có nghĩa vụ bất kể nơi ở.",
    "difficulty": "easy",
    "status": "active"
  },
  {
    "subjectId": "SUB06",
    "examPeriodId": "EP04",
    "teacherId": "T001",
    "type": "true_false",
    "questionText": "Tình huống: An định cư ở nước ngoài. Nhận định sau đúng hay sai: An có thể bỏ học các giá trị văn hóa, lịch sử Việt Nam vì ở nước ngoài thấy không cần thiết.",
    "options": [
      { "text": "Đúng", "isCorrect": False },
      { "text": "Sai", "isCorrect": True }
    ],
    "explanation": "Bảo tồn văn hóa là trách nhiệm của thế hệ người Việt.",
    "hint": "Truyền thống lịch sử luôn phải được tôn trọng và lưu trữ.",
    "difficulty": "easy",
    "status": "active"
  },
  {
    "subjectId": "SUB06",
    "examPeriodId": "EP04",
    "teacherId": "T001",
    "type": "true_false",
    "questionText": "Tình huống: An định cư ở nước ngoài. Nhận định sau đúng hay sai: Nếu là An, em sẽ vừa học tập, rèn luyện bản thân, vừa giữ gìn và tìm hiểu văn hóa Việt Nam.",
    "options": [
      { "text": "Đúng", "isCorrect": True },
      { "text": "Sai", "isCorrect": False }
    ],
    "explanation": "Là công dân ưu tú thì phải phát huy bản sắc dân tộc, học tập để làm đẹp hình ảnh.",
    "hint": "Cách ứng xử đẹp và mang ý nghĩa cực lớn.",
    "difficulty": "medium",
    "status": "active"
  },
  {
    "subjectId": "SUB06",
    "examPeriodId": "EP04",
    "teacherId": "T001",
    "type": "true_false",
    "questionText": "Tình huống: Hải 15 tuổi bị bố mẹ ép học mức căng thẳng. Lời nhận định sau đây: Hải có quyền được học tập nhưng cũng cần thời gian nghỉ ngơi, vui chơi và phát triển toàn diện.",
    "options": [
      { "text": "Đúng", "isCorrect": True },
      { "text": "Sai", "isCorrect": False }
    ],
    "explanation": "Quyền trẻ em bao gồm quyền phát triển thể chất và nghỉ ngơi hợp lý.",
    "hint": "Sức khoẻ là quan trọng nhất.",
    "difficulty": "medium",
    "status": "active"
  },
  {
    "subjectId": "SUB06",
    "examPeriodId": "EP04",
    "teacherId": "T001",
    "type": "true_false",
    "questionText": "Tình huống: Học sinh bị ép học gây mệt mỏi. Lời nhận định sau đây: Vì bố mẹ yêu cầu, Hải không cần quan tâm đến quyền vui chơi, hoạt động ngoại khóa của mình.",
    "options": [
      { "text": "Đúng", "isCorrect": False },
      { "text": "Sai", "isCorrect": True }
    ],
    "explanation": "Hành vi cấm đoán hoàn toàn là xâm phạm sự tự do và phát triển của trẻ. Trẻ luôn có quyền.",
    "hint": "Cha mẹ dù áp lực nhưng không được cướp quyền trẻ em.",
    "difficulty": "medium",
    "status": "active"
  }
]

app_url = get_gas_url()
payload = {
    "action": "bulkCreateQuestions",
    "questions": data
}
print(f"Uploading {len(data)} GDCD 6 questions to Google Sheets...")
try:
    response = requests.post(app_url, json=payload)
    print("Status code:", response.status_code)
    print("Response text:", response.text)
except Exception as e:
    print("Error doing requests:")
    print(e)
