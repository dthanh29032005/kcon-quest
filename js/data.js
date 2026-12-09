/* Dữ liệu câu hỏi của K-Con Quest.
   Muốn thêm câu hỏi: thêm một dòng vào mảng tương ứng, giữ đúng định dạng.
   Mã chủ đề: kn = Khái niệm, kp = K-Pop, fd = Phim & Drama, gw = Game · Webtoon · Web novel */

// Các nút chủ đề ở đầu trang: [mã, nhãn]
const TOP=[["all","Tất cả"],["kn","Khái niệm (T2)"],["kp","K-Pop (T3–5)"],["fd","Phim & Drama (T6–7)"],["gw","Game · Webtoon · Web novel"]];
// Tên chủ đề hiện trên thẻ câu hỏi
const TN={kn:"Khái niệm",kp:"K-Pop",fd:"Phim & Drama",gw:"Game · Webtoon · Web novel"};

// Trắc nghiệm: [chủ đề, câu hỏi, [4 đáp án], vị trí đáp án đúng (0–3), giải thích]
// Đáp án được xáo trộn khi chơi, nên cứ để đáp án đúng ở vị trí 0 cho dễ nhìn.
const Q=[
["kn","Luật nào (1999) đánh dấu việc văn hoá trở thành “ngành công nghiệp” ở Hàn?",["문화산업진흥기본법","온라인디지털콘텐츠산업발전법","방송법","저작권법"],0,"문화산업진흥기본법 1999 gộp phim, nhạc, xuất bản, game thành một lĩnh vực chính sách."],
["kn","Luật năm 2002 định nghĩa “디지털콘텐츠” là luật nào?",["온라인디지털콘텐츠산업발전법","문화산업진흥기본법","정보통신망법","콘텐츠진흥법 1999"],0,"Điểm cốt lõi: gộp theo dạng nội dung số, không theo thể loại."],
["kn","Gốc Latin contentum của từ “content” nghĩa là gì?",["Thứ chứa bên trong cái bình","Người sáng tạo","Sản phẩm kỹ thuật số","Kênh phân phối"],0,"Content vốn là danh từ chung: “nội dung” mà một phương tiện truyền tải."],
["kn","Netflix, YouTube, Spotify thuộc khái niệm nào?",["플랫폼","매체","콘텐츠","문화상품"],0,"매체 = thứ chứa (TV, điện thoại), 콘텐츠 = thứ được chứa, 플랫폼 = nơi kết nối và phân phối."],
["kn","TV, điện thoại, giấy, màn hình là gì?",["매체 (Media)","콘텐츠","플랫폼","IP"],0,"Media là “thứ chứa đựng”."],
["kn","Câu nào phân biệt đúng 한류 và K-콘텐츠?",["한류 là hiện tượng, K-콘텐츠 là thành phần tạo nên nó","K-콘텐츠 là hiện tượng, 한류 là thành phần","Hai từ hoàn toàn giống nhau","한류 chỉ dùng cho K-Pop"],0,"Giảng viên dặn nhớ: 한류 = hiện tượng, K-콘텐츠 = tác phẩm, IP, hệ sinh thái kinh doanh."],
["kn","Tầng khái niệm nào nhấn mạnh góc nhìn công nghiệp, giá trị kinh tế?",["문화상품","문화콘텐츠","콘텐츠","매체"],0,"콘텐츠 rộng nhất → 문화콘텐츠 (sáng tạo, bản sắc) → 문화상품 (giá trị kinh tế)."],
["kn","Trường hợp nào chỉ có IP là của Hàn, còn vốn, ngôn ngữ, diễn viên là nước ngoài?",["Remake ở nước ngoài","Parasite","BLACKPINK","Squid Game"],0,"Bốn ca khó: Parasite (điển hình), Squid Game (vốn Netflix), BLACKPINK (thành viên đa quốc tịch), remake (chỉ IP Hàn)."],
["kn","Vì sao người ta nói K-pop, K-beauty nhưng không nói “K-car”?",["“K-” đã thành thương hiệu văn hoá, không chỉ là nhãn xuất xứ","Vì Hyundai không phải công ty Hàn","Vì luật cấm dùng chữ K","Vì ô tô không xuất khẩu"],0,"K- = xuất xứ + hệ thống sản xuất + phong cách + nhận thức của khán giả toàn cầu."],
["kp","Đường cong cảm xúc cơ bản của một bài K-Pop là gì?",["인트로 → 빌드업 → 드롭 → 브릿지 → 피날레","인트로 → 브릿지 → 피날레 → 드롭","벌스 → 코러스 → 아웃트로","드롭 → 인트로 → 피날레"],0,"Mục đích: tạo ra catharsis có thể dự đoán được."],
["kp","Judith Butler gắn với khái niệm nào?",["수행성 (Performativity)","자기생산성","정동 경제","유사개별화"],0,"Bản sắc “idol” hình thành qua hành vi lặp lại, cả trên và ngoài sân khấu."],
["kp","Erika Fischer-Lichte gắn với khái niệm nào?",["자기생산성: buổi diễn là sự kiện do khán giả cùng tạo","수행성","Nghi lễ + trò chơi + kịch","느낌의 구조"],0,"Tiếng hò hét, 응원법 biến đổi năng lượng buổi diễn."],
["kp","Theo Schechner, 칼군무 được xem như cái gì?",["Một nghi lễ thể hiện kỷ luật, tính chuyên nghiệp","Một trò chơi ngẫu hứng","Quảng cáo cho công ty","Lỗi của hệ thống"],0,"Schechner: trình diễn = nghi lễ lặp lại + trò chơi + kịch."],
["kp","Fan thế hệ 4 được gọi là gì?",["Prosumer: vừa sản xuất vừa tiêu dùng","Người tiêu dùng thụ động","Thành viên fan café","Người xem truyền hình"],0,"1: thụ động → 2: giao tiếp → 3: tái trình diễn → 4: prosumer."],
["kp","Đường cong cảm xúc của BTS 〈Fake Love〉 là gì?",["Tuyệt vọng → bùng nổ → thanh lọc","Vui → buồn → vui","Hoài niệm Y2K","Bình yên → bình yên"],0,"Nốt cao ở cao trào là “công tắc catharsis”."],
["kp","Kim Sisters lên Ed Sullivan Show bao nhiêu lần?",["22 lần","5 lần","12 lần","40 lần"],0,"Nhiều hơn cả Beatles và Elvis."],
["kp","윤복희 học văn hoá biểu diễn quốc tế ở đâu?",["미8군 무대","SM 연습실","Ed Sullivan Show","Tokyo Dome"],0,"Ở sân khấu 미8군, “người biểu diễn” sống sót tốt hơn “người chỉ hát”."],
["kp","Ai là quản lý đã huấn luyện 김완선 một cách có hệ thống?",["한백희","이수만","박진영","양현석"],0,"Đây là tiền lệ có cấu trúc giống hệ thống idol."],
["kp","Vai trò đúng nhất của 서태지와 아이들 (1992) là gì?",["Chứng minh thị trường thiếu niên tồn tại","Tạo ra hệ thống thực tập sinh","Nhóm idol đầu tiên của SM","Đưa K-Pop sang Mỹ"],0,"Seo Taiji là nhạc sĩ tự sáng tác, không phải idol do công ty đào tạo."],
["kp","H.O.T. ra mắt năm nào, ở công ty nào?",["1996, SM","1992, DSP","1999, YG","2003, JYP"],0,"Có tính cách thiết kế cho từng thành viên và fanclub chính thức."],
["kp","DSP tung nhóm nào ra để đối đầu với H.O.T.?",["젝스키스","신화","god","S.E.S."],0,"젝스키스 debut năm 1997. Cạnh tranh làm thị trường lớn thêm."],
["kp","Từ “韓流” do ai đặt ra?",["Báo chí Trung Quốc cuối thập niên 1990","Chính phủ Hàn Quốc","SM Entertainment","Báo chí Nhật"],0,"Ban đầu từ này đi kèm cái nhìn hoài nghi."],
["kp","Hàn Quốc mở cửa văn hoá Nhật trong giai đoạn nào?",["1998–2004","1992","2010–2012","1988"],0,"Các công ty Hàn học mô hình Nhật: single, sự kiện bắt tay, fan event."],
["kp","Chiến lược của BoA ở Nhật là gì?",["Học tiếng Nhật thành thạo rồi debut như ngôi sao địa phương","Hát tiếng Hàn, có phụ đề","Chỉ hoạt động online","Debut cùng một nhóm Nhật"],0,"Chuyển từ “ca sĩ Hàn ra nước ngoài” sang “sản xuất ngôi sao địa phương”."],
["kp","Super Junior-M nhắm vào thị trường nào?",["Trung Quốc","Nhật","Mỹ","Thị trường trot trong nước"],0,"Sau đó 〈Sorry, Sorry〉 (2009) thành công toàn châu Á."],
["kp","Hàn Quốc triển khai THAAD (사드) năm 2017. Hệ quả là gì?",["한한령: hạn chế nội dung Hàn ở Trung Quốc","Hàn–Trung lập quan hệ","Mở cửa văn hoá Nhật","Gangnam Style nổi tiếng"],0,"Toàn cầu hoá là bước vào nhiều quan hệ chính trị hơn."],
["kp","Sự kiện Tzuyu (TWICE) cầm cờ Đài Loan xảy ra năm nào?",["2016","2012","2019","2008"],0,"JYP đăng video Tzuyu xin lỗi."],
["kp","Gangnam Style (2012) được đánh giá thế nào?",["Lan toả không theo kế hoạch, không phải sản phẩm điển hình của hệ thống K-Pop","Đỉnh cao của hệ thống idol SM","Chiến lược bản địa hoá ở Nhật","Thất bại thương mại"],0,"Thuật toán + parody + meme."],
["kp","Với idol thế hệ 4, thị trường toàn cầu là gì?",["Điểm xuất phát, không phải đích đến","Đích đến sau khi thành công trong nước","Không quan trọng","Chỉ là Nhật"],0,"Thế hệ 3: trong nước → toàn cầu. Thế hệ 4: toàn cầu từ đầu."],
["kp","Nhóm nào thuộc thế hệ 5?",["ILLIT","BIGBANG","EXO","Fin.K.L."],0,"Thế hệ 5: RIIZE, ILLIT, TWS, ZEROBASEONE… Đây là cách gọi trong ngành, không phải phân loại học thuật."],
["kp","Câu nào tóm tắt đúng thế hệ 2?",["“Bán idol cho châu Á”","“Tạo ra idol”","“Sinh ra trên nền tảng toàn cầu”","“Fan tham gia từ trước debut”"],0,"Thế hệ 2: ra nước ngoài, bản địa hoá, unit."],
["kp","Đâu không phải lý do nhóm idol có nhiều thành viên?",["Để giảm chi phí đào tạo","Phủ nhiều gu fan","Phân tán rủi ro","Phân vai hát, rap, nhảy"],0,"Nhóm còn là một “hệ thống truyền thông mini”."],
["fd","《자유부인》 Madame Freedom ra mắt năm nào?",["1956","1960","1999","1982"],0,"Ham muốn mới của phụ nữ được thể hiện, nhưng cái kết vẽ lại ranh giới xã hội."],
["fd","《하녀》 The Housemaid (1960) do ai đạo diễn?",["김기영","봉준호","강제규","박찬욱"],0,"Ham muốn + giai cấp: HOUSE = SOCIETY."],
["fd","Khán giả chính của drama truyền hình thời đầu là ai?",["Nội trợ","Học sinh","Doanh nhân","Người nước ngoài"],0,"Vì vậy chủ đề thường là hôn nhân, ngoại tình, mâu thuẫn nhà chồng."],
["fd","Pseudo-Individualization (유사개별화) là khái niệm của ai?",["Adorno","Butler","Jenkins","Schechner"],0,"Trông có vẻ khác nhưng lặp lại cùng một công thức."],
["fd","《쉬리》 (1999) có khoảng bao nhiêu khán giả?",["6,2 triệu","1 triệu","12 triệu","620 nghìn"],0,"Vượt kỷ lục Titanic tại Hàn, mở thời blockbuster kiểu Hàn."],
["fd","Hiệu ứng nào giúp Hàn nhận ra văn hoá có thể là ngành công nghiệp?",["Hiệu ứng Jurassic Park","Hiệu ứng Titanic","Hiệu ứng Gangnam","Hiệu ứng Netflix"],0,"Một bộ phim được so với xuất khẩu ô tô."],
["fd","《사랑이 뭐길래》 được phân tích qua xã hội nào?",["Trung Quốc đầu thập niên 1990","Nhật thập niên 2000","Mỹ năm 2021","Đài Loan năm 2016"],0,"FAMILY = POWER → RESONANCE."],
["fd","《겨울연가》 thu hút đặc biệt nhóm khán giả nào?",["Phụ nữ trung niên Nhật","Thanh niên Trung Quốc","Gen Z Mỹ","Đàn ông Hàn"],0,"Họ tiêu thụ nỗi hoài niệm: melodrama cổ điển, thời kinh tế hoàng kim."],
["fd","Công thức của 《대장금》 là gì?",["Vỏ truyền thống × câu chuyện thành công hiện đại","Bạo lực × hài","Khoa học viễn tưởng","Tình yêu học đường"],0,"ONE TEXT, MANY NEEDS."],
["fd","Parasite tạo ra loại tác động nào?",["DISCOURSE (담론)","PARTICIPATION (참여)","RESONANCE","NOSTALGIA"],0,"Parasite đặt câu hỏi về trung tâm và ngoại vi của điện ảnh thế giới."],
["fd","Squid Game tạo ra loại tác động nào?",["PARTICIPATION (참여)","DISCOURSE (담론)","Chỉ là doanh thu","Normalization"],0,"Người xem làm dalgona, cosplay, meme: xem trở thành hành vi văn hoá."],
["fd","“SPACE = CLASS” là phân tích về phim nào?",["Parasite","Shiri","Madame Freedom","Squid Game"],0,"Trên/dưới, sáng/tối, rộng/hẹp."],
["fd","Bong Joon-ho nói rào cản phụ đề cao bao nhiêu?",["1 inch","1 mét","10 cm","1 foot"],0,"Và câu “The Oscars are very local.”"],
["fd","KPop Demon Hunters (2025) do ai sản xuất?",["Netflix × Sony Pictures Animation","CJ ENM","HYBE","Studio Ghibli"],0,"Không làm ở Hàn nhưng tạo ra hiện tượng văn hoá K → WHO MADE IT? ≠ WHAT IS IT?"],
["fd","《Maybe Happy Ending》 đạt thành tích gì?",["Tony Awards 2025, 6 giải gồm Best Musical","Oscar Phim hay nhất","Grammy","Cành cọ vàng"],0,"Hue Park (Hàn) × Will Aronson (Mỹ)."],
["fd","Theo bài giảng, “K” trong K-Drama là gì?",["Social Experience / Narrative Grammar","System / Practice","Chỉ là quốc tịch","Genre × CGI"],0,"Còn K-Pop = System/Practice; K-Film = Social Experience × Genre × Cinematic Expression."],
["fd","Câu hỏi “đúng” về 《애마부인》 theo giảng viên là gì?",["Vì sao ngành lúc đó cứ sản xuất loại phim này?","Vì sao phim xưa hở hang?","Ai đóng vai chính?","Phim có lãi không?"],0,"Kiểm duyệt, thương mại và cấu trúc ngành quyết định hướng nội dung."],
["fd","Vì sao drama dùng mô-típ phóng đại (mất trí nhớ, bí mật thân thế…)?",["Vì logic ngành: rating, cliffhanger, lịch phát sóng tuần","Vì đạo diễn non tay","Vì luật bắt buộc","Vì khán giả nước ngoài yêu cầu"],0,"MELODRAMA AS AN INDUSTRIAL FORM."],
["gw","Game online tiên phong năm 1996 là game nào?",["바람의 나라","리니지","스타크래프트","PUBG"],0,"리니지 ra năm 1998."],
["gw","“구조적 한류” gắn với ngành nào?",["K-GAME","K-Drama","K-Pop","Web novel"],0,"Lan toả cả cách vận hành và hệ thống kinh tế (F2P, live service)."],
["gw","F2P nghĩa là gì?",["Chơi miễn phí + thu phí một phần","Trả tiền một lần","Chỉ chơi trên PC","Free to Print"],0,"Kèm theo live service: cập nhật liên tục sau khi phát hành."],
["gw","Ai mở ra khả năng webtoon truyện dài trên cổng thông tin (portal)?",["강풀 《순정만화》","박광수","귀여니","이영도"],0,"Sau đó 다음 만화속세상 và 네이버웹툰 lập hệ thống đăng định kỳ."],
["gw","OSMU nghĩa là gì?",["One Source Multi Use","Online Story Multi User","Open Source Media Unit","One Show Many Updates"],0,"Webtoon → phim, drama, anime để tối đa giá trị IP."],
["gw","Thị trường web novel trong nước Hàn năm 2024 khoảng bao nhiêu?",["1.350 tỷ won","135 tỷ won","13.500 tỷ won","1.039 tỷ won"],0,"Năm 2022 khoảng 1.039 tỷ won, tăng 29,9%. Đây là thị trường trong nước, không phải toàn cầu."],
["gw","Naver đã mua nền tảng nào?",["Wattpad","Tapas","Wuxiaworld","Radish"],0,"Kakao mua Tapas và Wuxiaworld."],
["gw","《퇴마록》 (1993) do ai viết?",["이우혁","이영도","싱숑","산경"],0,"Bắt đầu đăng trên 하이텔."],
["gw","《드래곤 라자》 và 《눈물을 마시는 새》 do ai viết?",["이영도","이우혁","귀여니","강풀"],0,"《눈물을 마시는 새》 nay được Krafton làm thành game."],
["gw","“참여문화 (Participatory Culture)” là khái niệm của ai?",["Henry Jenkins","Adorno","Butler","Fischer-Lichte"],0,"Người tiêu dùng chủ động sản xuất và chia sẻ nội dung."],
["gw","귀여니 nổi tiếng với tác phẩm nào?",["그놈은 멋있었다","퇴마록","재벌집 막내아들","시맨틱 에러"],0,"Văn phong lấy độc giả làm trung tâm, ưu tiên cảm giác hơn chính tả."],
["gw","“회귀” trong web novel nghĩa là gì?",["Quay về quá khứ, mang theo thông tin tương lai","Nhập vào nhân vật khác","Tái sinh ở thế giới mới","Lên cấp trong game"],0,"빙의 = nhập vào nhân vật khác; 환생 = tái sinh."],
["gw","Radish (Kakao) đóng cửa là ví dụ cho điều gì?",["Toàn cầu hoá web novel không phải lúc nào cũng thành công","Web novel đã chết","Webtoon thắng web novel","Naver độc quyền"],0,"Rào cản: chi phí dịch, thói quen đọc và trả tiền khác nhau."],
["gw","《재벌집 막내아들》 do ai viết?",["산경","싱숑","이영도","강풀"],0,"Web novel → drama JTBC → độc giả quay lại đọc bản gốc."],
["gw","《전지적 독자 시점》 do ai viết?",["싱숑","산경","이우혁","귀여니"],0,"Truyện meta về việc đọc. Web novel → webtoon → phim."],
["gw","Nền tảng web novel có xoá bỏ việc “gác cổng” không?",["Không, việc gác cổng chuyển sang thuật toán và bảng xếp hạng của nền tảng","Có, hoàn toàn tự do","Không, nhà xuất bản vẫn duyệt hết","Có, nhờ luật mới"],0,"Vòng qua được nhà xuất bản thì lại gặp nền tảng gác cổng."]
];

// Đúng / Sai: [chủ đề, mệnh đề, true nếu đúng / false nếu sai, giải thích]
const TF=[
["kp","Nhà nước Hàn Quốc đã tạo ra K-Pop.",false,"Đây là cách giải thích giản lược. Chính sách chỉ là một trong nhiều điều kiện."],
["kp","Seo Taiji là idol do công ty đào tạo.",false,"Ông là nhạc sĩ tự sáng tác."],
["kp","Từ 한류 do báo chí Trung Quốc đặt ra.",true,"Cuối thập niên 1990."],
["kp","Sau khi Hàn cắt quan hệ năm 1992, người Đài Loan ngừng xem nội dung Hàn.",false,"Đài Loan vẫn là cứ điểm quan trọng của Hallyu thời đầu."],
["kp","Nhật là thị trường âm nhạc lớn thứ 2 thế giới.",true,"Chỉ sau Mỹ."],
["kp","“Thế hệ 5” là phân loại học thuật cố định.",false,"Đây là cách gọi của công ty và báo chí."],
["kp","Gangnam Style là sản phẩm điển hình của hệ thống K-Pop.",false,"Nó lan toả không theo kế hoạch."],
["kp","Idol là nội dung đa phương tiện được thiết kế theo kiểu công nghiệp.",true,"Hát, nhảy, ngoại hình, tính cách, quan hệ với fan gộp thành một sản phẩm."],
["kp","Nhóm nhiều thành viên giúp phân tán rủi ro so với solo.",true,"Đây là một phần của logic công nghiệp."],
["kp","Kim Sisters đã có hệ thống thực tập sinh hiện đại.",false,"Họ chưa có thực tập sinh, công ty sản xuất nhóm hay quản lý fandom."],
["kp","BoA debut ở Nhật bằng tiếng Hàn.",false,"BoA học tiếng Nhật thành thạo rồi mới debut."],
["kp","Toàn cầu hoá giúp K-Pop thoát khỏi chính trị.",false,"Nó khiến K-Pop bước vào nhiều quan hệ chính trị hơn (Tzuyu, 한한령)."],
["kp","S.E.S. và Fin.K.L. debut trong giai đoạn 1997–98.",true,"Đây là lúc hệ thống idol nữ được xác lập."],
["kn","한류 và K-콘텐츠 là hai từ hoàn toàn giống nghĩa.",false,"한류 là hiện tượng, K-콘텐츠 là thành phần."],
["kn","Theo luật năm 2002, nội dung được gộp theo “dạng nội dung số” chứ không theo thể loại.",true,"온라인디지털콘텐츠산업발전법."],
["kn","Squid Game có vốn và kênh phân phối từ nước ngoài (Netflix).",true,"Vì vậy đây là ca khó khi định nghĩa K-content."],
["fd","Squid Game thành công chỉ vì Netflix phân phối toàn cầu.",false,"Nền tảng tạo ra khả năng tiếp cận, còn NEED nằm ở nội dung."],
["fd","KPop Demon Hunters được sản xuất tại Hàn Quốc.",false,"Phim do Netflix × Sony Pictures Animation làm."],
["fd","Melodrama phóng đại chỉ là do người làm phim non tay.",false,"Đây là MELODRAMA AS AN INDUSTRIAL FORM."],
["fd","Parasite tạo ra tác động kiểu “participation”.",false,"Parasite = discourse, Squid Game = participation."],
["fd","Netflix 《애마》 (2025) dựng lại quá trình làm 《애마부인》.",true,"Nhìn lại quá khứ từ góc nhìn hiện tại."],
["fd","《쉬리》 kể về đặc vụ Nam và Bắc Triều Tiên.",true,"Cộng thêm khủng bố và tình yêu."],
["fd","Drama truyền hình thời đầu thường phát trực tiếp.",true,"TECHNOLOGY SHAPES STORY."],
["gw","Đăng truyện nhiều kỳ là phát minh của web novel.",false,"Dickens đã đăng truyện nhiều kỳ từ thế kỷ 19."],
["gw","1.350 tỷ won là doanh thu web novel toàn cầu.",false,"Đây là thị trường trong nước Hàn (KPIPA)."],
["gw","Wattpad thuộc Kakao.",false,"Wattpad thuộc Naver; Tapas, Wuxiaworld thuộc Kakao."],
["gw","PC방 là yếu tố quan trọng giúp ngành game Hàn phát triển.",true,"Đây vừa là nơi tiếp cận game vừa là không gian xã hội."],
["gw","Webtoon tối ưu cho cách cuộn dọc trên điện thoại.",true,"세로 스크롤."],
["gw","Web novel Hàn đã phổ biến đại chúng toàn cầu ngang K-Pop.",false,"Thế mạnh của nó là IP gốc; người nước ngoài chủ yếu biết qua webtoon, anime."]
];

// Ghép cặp: [chủ đề, tiếng Hàn, tiếng Việt]
const M=[
["kn","콘텐츠","Nội dung"],["kn","매체","Phương tiện truyền thông"],["kn","플랫폼","Nền tảng phân phối"],["kn","문화상품","Sản phẩm văn hoá"],["kn","한류","Hiện tượng làn sóng Hàn"],
["kp","감정 설계","Thiết kế cảm xúc"],["kp","정동 경제","Kinh tế cảm xúc"],["kp","느낌의 구조","Cấu trúc cảm xúc"],["kp","수행성","Tính trình diễn (Butler)"],["kp","칼군무","Vũ đạo đồng bộ tuyệt đối"],["kp","응원법","Cách hô cổ vũ"],["kp","직캠","Fancam"],["kp","프로슈머","Prosumer"],["kp","연습생","Thực tập sinh"],["kp","현지화","Bản địa hoá"],["kp","노예 계약","Hợp đồng nô lệ"],["kp","한한령","Lệnh hạn chế Hàn của TQ"],["kp","문화제국주의","Chủ nghĩa đế quốc văn hoá"],["kp","문화혼종","Lai ghép văn hoá"],
["fd","재현","Tái hiện"],["fd","규범화","Chuẩn hoá"],["fd","유사개별화","Giả cá biệt hoá (Adorno)"],["fd","출생의 비밀","Bí mật thân thế"],["fd","시청률","Tỷ suất người xem"],["fd","검열","Kiểm duyệt"],["fd","담론","Diễn ngôn"],["fd","반지하","Nhà bán hầm"],
["gw","원천 IP","IP gốc"],["gw","역소비","Quay lại đọc bản gốc"],["gw","회귀","Hồi quy về quá khứ"],["gw","빙의","Nhập vào nhân vật khác"],["gw","환생","Tái sinh"],["gw","기다리면 무료","Chờ thì miễn phí"],["gw","세로 스크롤","Cuộn dọc"],["gw","확률형 아이템","Vật phẩm ngẫu nhiên (gacha)"],["gw","판호","Giấy phép game của TQ"],["gw","참여문화","Văn hoá tham gia"],["gw","게이트키퍼","Người gác cổng"]
];
