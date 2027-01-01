# Orientação de segurança deste repositório
- Todo acesso a dado exige sessão válida e verificação de posse ou papel.
- Nunca registrar senha, token, documento ou e-mail completo em log.
- SQL só parametrizado. Proibido montar consulta com texto do usuário.
- Proibido dangerouslySetInnerHTML com conteúdo não sanitizado.
- Segredo nunca em variável NEXT_PUBLIC_.
